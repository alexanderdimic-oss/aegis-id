import type {
  PartData,
  Segment,
  IntelligencePack,
  DistributorResult,
  SpecEntry,
} from '../types';
import { intelligenceCatalog, inventoryByMpn } from '../data/intelligence';
import { manufacturerPrefixes } from '../data/patternLibrary';
import { parseMpn } from './patternEngine';

export function fieldCoverage(part: PartData): string[] {
  const keys: Array<keyof PartData> = [
    'manufacturer', 'description', 'family', 'package', 'lifecycle',
    'leadTime', 'category', 'series', 'pinCount', 'mountType',
    'operatingTemp', 'moistureSensitivity', 'esdClass', 'countryOfOrigin',
    'datasheet', 'pcnHistory', 'secondSources', 'applications',
    'certifications', 'specEntries', 'cad', 'inventory', 'riskScore',
    'priceBreaks', 'isolationClass', 'dimensions',
  ];
  return keys.filter((k) => {
    const v = part[k];
    if (v == null) return false;
    if (Array.isArray(v)) return v.length > 0;
    if (typeof v === 'object') return Object.keys(v).length > 0;
    if (typeof v === 'string') return v.length > 0 && v !== 'Unknown';
    return true;
  });
}

export function computeRisk(part: PartData): { score: number; label: string } {
  let score = 18;
  if (part.status === 'eol') score += 48;
  if (part.status === 'conflict') score += 22;
  if (part.lifecycle === 'NRND') score += 28;
  const weeks = part.leadTimeWeeks ?? (parseInt(part.leadTime, 10) || 8);
  if (weeks >= 20) score += 18;
  else if (weeks >= 10) score += 8;
  const stock = part.distributors.reduce((s, d) => s + (d.status === 'resolved' ? d.stock : 0), 0);
  if (part.distributors.every((d) => d.status === 'resolved') && stock < 500) score += 12;
  if ((part.inventory?.qty ?? 0) < 200 && part.inventory?.abcClass === 'A') score += 10;
  score = Math.max(5, Math.min(98, score));
  const label = score >= 70 ? 'Elevated' : score >= 40 ? 'Watch' : 'Stable';
  return { score, label };
}

export function hydratePart(base: PartData): PartData {
  const overlay = intelligenceCatalog[base.mpn];
  const inventory = inventoryByMpn[base.mpn];
  const merged: PartData = {
    ...base,
    ...overlay,
    mpn: base.mpn,
    manufacturer: overlay?.manufacturer ?? base.manufacturer,
    description: overlay?.description ?? base.description,
    family: overlay?.family ?? base.family,
    package: overlay?.package ?? base.package,
    lifecycle: overlay?.lifecycle ?? base.lifecycle,
    status: overlay?.status ?? base.status,
    compliance: overlay?.compliance ?? base.compliance,
    specs: overlay?.specs ?? base.specs,
    distributors: base.distributors,
    inventory: overlay?.inventory ?? inventory,
    alternatives: overlay?.alternatives ?? base.alternatives,
  };

  if (!merged.specEntries?.length && merged.specs) {
    merged.specEntries = Object.entries(merged.specs).map(([key, value]) => ({
      key,
      value,
      group: 'electrical' as const,
    }));
  }

  if (merged.specs && merged.specEntries?.length) {
    const fromEntries: Record<string, string> = {};
    merged.specEntries.forEach((e) => {
      fromEntries[e.key] = e.unit ? `${e.value} ${e.unit}` : e.value;
    });
    merged.specs = { ...fromEntries, ...merged.specs };
  }

  const risk = computeRisk(merged);
  merged.riskScore = risk.score;
  merged.riskLabel = risk.label;
  return merged;
}

export function inferFromSegments(mpn: string, segments: Segment[]): Partial<PartData> {
  const mfrSeg = segments.find((s) => s.category === 'manufacturer');
  const pkgSeg = segments.find((s) => s.category === 'package');
  const famSeg = segments.find((s) => s.category === 'family');
  const fnSeg = segments.find((s) => s.category === 'function');

  const prefixHit = Object.keys(manufacturerPrefixes)
    .sort((a, b) => b.length - a.length)
    .find((p) => mpn.toUpperCase().startsWith(p));

  const manufacturer = mfrSeg?.meaning
    ?? (prefixHit ? manufacturerPrefixes[prefixHit] : undefined);

  const specEntries: SpecEntry[] = segments
    .filter((s) => s.category !== 'unknown')
    .map((s) => ({
      key: s.category,
      value: `${s.text} — ${s.meaning}`,
      group: s.category === 'package' || s.category === 'size' ? 'mechanical' : 'electrical',
    }));

  return {
    manufacturer: manufacturer ?? 'Unknown',
    family: famSeg?.meaning,
    package: pkgSeg?.meaning,
    description: [manufacturer, famSeg?.meaning, fnSeg?.meaning].filter(Boolean).join(' · ')
      || undefined,
    specEntries,
    originBrand: manufacturer,
  };
}

export function buildIntelligencePack(part: PartData): IntelligencePack {
  const segments = parseMpn(part.mpn);
  const coverage = fieldCoverage(part);
  return {
    extractedAt: new Date().toISOString(),
    source: 'aegis-id-mock',
    part,
    segments,
    fieldsPopulated: coverage.length,
    fieldCoverage: coverage,
  };
}

export function formatIntelligenceBrief(part: PartData): string {
  const lines = [
    `${part.mpn}  ·  ${part.manufacturer}`,
    part.originBrand && part.originBrand !== part.manufacturer
      ? `Heritage: ${part.originBrand}`
      : null,
    part.description,
    `Family ${part.family}  ·  ${part.package}${part.pinCount ? ` / ${part.pinCount}p` : ''}`,
    `Lifecycle ${part.lifecycle}  ·  Lead ${part.leadTime}  ·  Risk ${part.riskLabel ?? 'n/a'} (${part.riskScore ?? '–'})`,
    part.operatingTemp ? `Temp ${part.operatingTemp}` : null,
    part.isolationClass ? `Isolation ${part.isolationClass}` : null,
    part.datasheet ? `Datasheet ${part.datasheet.title} rev ${part.datasheet.revision} (${part.datasheet.pages}p)` : null,
    part.pcnHistory?.length ? `PCN latest: ${part.pcnHistory[0].id} — ${part.pcnHistory[0].summary}` : null,
    part.secondSources?.length
      ? `Second sources: ${part.secondSources.map((s) => `${s.mpn} (${s.manufacturer}, ${s.fit})`).join('; ')}`
      : null,
    part.inventory
      ? `Inventory ${part.inventory.qty.toLocaleString()}  ·  last ${part.inventory.lastUsed}  ·  ${part.inventory.projects.join(', ')}`
      : null,
    part.applications?.length ? `Apps: ${part.applications.join(' · ')}` : null,
  ];
  return lines.filter(Boolean).join('\n');
}

export function exportIntelligenceJson(part: PartData): string {
  return JSON.stringify(buildIntelligencePack(part), null, 2);
}

export function summarizeDistributors(distributors: DistributorResult[]): string {
  const ready = distributors.filter((d) => d.status === 'resolved');
  if (!ready.length) return 'Distributor crawl in progress…';
  const stock = ready.reduce((s, d) => s + d.stock, 0);
  const cheapest = [...ready].sort((a, b) => parseFloat(a.price.slice(1)) - parseFloat(b.price.slice(1)))[0];
  return `${stock.toLocaleString()} units across ${ready.length} authorized channels · floor ${cheapest.price} (${cheapest.name})`;
}
