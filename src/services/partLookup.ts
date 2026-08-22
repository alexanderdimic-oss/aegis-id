import type { PartData, DistributorResult, ExtractionStage } from '../types';
import { mockParts } from '../data/mockParts';
import { infineon6EDRegex } from '../data/patternLibrary';
import { parseMpn } from './patternEngine';
import { hydratePart, inferFromSegments } from './enrichment';

const distributorTemplates: Array<Omit<DistributorResult, 'status' | 'stock' | 'leadTime'>> = [
  { name: 'Mouser', price: '$0.42', authorized: true, packaging: 'Tube / Tray', moq: 1, sku: 'MSR' },
  { name: 'DigiKey', price: '$0.39', authorized: true, packaging: 'Cut tape / Tube', moq: 1, sku: 'DK' },
  { name: 'Arrow', price: '$0.45', authorized: true, packaging: 'Factory pack', moq: 25, sku: 'ARW', pcn: 'PCN noted — see intelligence dossier' },
];

function generateDistributors(part: PartData): DistributorResult[] {
  const seed = part.mpn.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const weeks = part.leadTimeWeeks ?? (parseInt(part.leadTime, 10) || 4);
  const priceHint = part.priceBreaks?.[0]?.unitPrice;

  return distributorTemplates.map((d, i) => {
    const stock = Math.max(0, 9800 - i * 2800 + ((seed * (i + 3)) % 4200) - (weeks > 12 ? 4000 : 0));
    return {
      ...d,
      price: priceHint && i === 0 ? priceHint : d.price,
      stock,
      status: 'pending' as const,
      leadTime: weeks > 10 ? `${weeks} weeks` : d.name === 'DigiKey' ? '2 days' : d.name === 'Mouser' ? '4 days' : '1 week',
      pcn: i === 2 && part.pcnHistory?.[0]
        ? `${part.pcnHistory[0].id}: ${part.pcnHistory[0].summary}`
        : d.pcn,
      sku: `${d.sku}-${part.mpn.replace(/[^A-Z0-9]/g, '').slice(0, 10)}`,
      moq: part.moq && i === 2 ? part.moq : d.moq,
    };
  });
}

function inferInfineon6ED(mpn: string): PartData | null {
  const match = mpn.trim().toUpperCase().match(infineon6EDRegex);
  if (!match) return null;

  const [, , seriesCode, packageCode] = match;
  const series = seriesCode ?? '';
  const is3Phase = series.startsWith('105') || series.startsWith('104');
  const packageLabel = packageCode
    ? (packageCode.startsWith('1CB') || packageCode.startsWith('1CC')
      ? 'PG-DSO-36'
      : packageCode.startsWith('1CA')
        ? 'PG-DSO-20'
        : packageCode.startsWith('1D')
          ? 'PG-VQFN-32'
          : `Config ${packageCode}`)
    : 'See datasheet';

  const fullMpn = mpn.trim().toUpperCase();

  return {
    mpn: fullMpn,
    manufacturer: 'Infineon',
    originBrand: 'Siemens / Infineon',
    description: is3Phase
      ? 'EiceDRIVER Compact 3-phase gate driver for IGBT/SiC/MOSFET'
      : 'EiceDRIVER isolated gate driver IC',
    family: `6ED${series} — EiceDRIVER${is3Phase ? ' Compact' : ''}`,
    series: `6ED${series}`,
    category: is3Phase ? 'Gate Driver — 3-phase' : 'Gate Driver — isolated',
    package: packageLabel,
    packageCode,
    pinCount: packageLabel.includes('36') ? 36 : packageLabel.includes('20') ? 20 : 32,
    mountType: 'SMD',
    lifecycle: 'Active',
    status: 'active',
    compliance: { rohs: 99, reach: 98, reliability: 95 },
    leadTime: '8 weeks',
    leadTimeWeeks: 8,
    cadAvailable: true,
    componentType: 'ic',
    isolationClass: 'Bootstrap / level-shift (functional)',
    specs: is3Phase
      ? {
          Type: '3-phase gate driver',
          'Bus Voltage': 'up to 95 V',
          'Output Current': '0.5 A typ',
          Application: 'Motor drive / industrial inverter',
        }
      : {
          Type: 'Isolated gate driver',
          Isolation: 'Functional isolation',
          Application: 'Industrial / automotive drive',
        },
    distributors: [],
  };
}

function generateGenericPart(mpn: string): PartData {
  const segments = parseMpn(mpn);
  const inferred = inferFromSegments(mpn, segments);
  const knownMfr = inferred.manufacturer && inferred.manufacturer !== 'Unknown';

  return {
    mpn: mpn.trim().toUpperCase(),
    manufacturer: inferred.manufacturer ?? 'Unknown',
    description: knownMfr
      ? (inferred.description ?? `${inferred.manufacturer} part — structural decode applied`)
      : 'Unrecognized part — heuristic analysis applied',
    family: inferred.family ?? 'Unknown Family',
    package: inferred.package ?? 'Unknown',
    lifecycle: knownMfr ? 'Active' : 'Unknown',
    status: 'active',
    compliance: { rohs: knownMfr ? 90 : 75, reach: knownMfr ? 88 : 70, reliability: knownMfr ? 80 : 65 },
    leadTime: '12 weeks',
    leadTimeWeeks: 12,
    cadAvailable: false,
    componentType: 'generic',
    specEntries: inferred.specEntries,
    originBrand: inferred.originBrand,
    distributors: [],
  };
}

export function lookupPart(mpn: string): PartData {
  const key = Object.keys(mockParts).find(
    (k) => k.toUpperCase() === mpn.trim().toUpperCase(),
  );

  const base = key
    ? { ...mockParts[key] }
    : inferInfineon6ED(mpn) ?? generateGenericPart(mpn);

  const hydrated = hydratePart(base);
  hydrated.distributors = generateDistributors(hydrated);
  return hydratePart(hydrated);
}

export async function runExtractionStages(
  mpn: string,
  onStage: (stage: ExtractionStage) => void,
): Promise<PartData> {
  onStage('lexical');
  await delay(280);
  onStage('predicted');
  await delay(420);
  onStage('crossref');
  await delay(520);
  const part = lookupPart(mpn);
  onStage('complete');
  return part;
}

export async function resolveDistributors(
  distributors: DistributorResult[],
  onUpdate: (updated: DistributorResult[]) => void,
): Promise<void> {
  const copy = [...distributors];
  for (let i = 0; i < copy.length; i++) {
    await delay(380 + i * 260);
    copy[i] = { ...copy[i], status: 'resolved' };
    onUpdate([...copy]);
  }
}

export async function fetchDatasheet(_mpn: string): Promise<{ url: string; pages: number }> {
  await delay(900);
  return { url: '#mock-datasheet', pages: 24 };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
