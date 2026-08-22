import type { PartData, DistributorResult, ExtractionStage } from '../types';
import { mockParts } from '../data/mockParts';

const distributorTemplates: Omit<DistributorResult, 'status'>[] = [
  { name: 'Mouser', stock: 12400, price: '$0.42', leadTime: '4 days' },
  { name: 'DigiKey', stock: 8200, price: '$0.39', leadTime: '2 days' },
  { name: 'Arrow', stock: 3100, price: '$0.45', leadTime: '1 week', pcn: 'PCN-2025-0847: Die shrink, form-fit-function' },
];

function generateDistributors(mpn: string, leadWeeks: number): DistributorResult[] {
  const seed = mpn.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return distributorTemplates.map((d, i) => ({
    ...d,
    stock: Math.max(0, d.stock + ((seed * (i + 1)) % 5000) - 2500),
    status: 'pending' as const,
    leadTime: leadWeeks > 10 ? `${leadWeeks} weeks` : d.leadTime,
  }));
}

export function lookupPart(mpn: string): PartData {
  const key = Object.keys(mockParts).find(
    (k) => k.toUpperCase() === mpn.trim().toUpperCase(),
  );

  const base = key
    ? { ...mockParts[key] }
    : generateGenericPart(mpn);

  base.distributors = generateDistributors(base.mpn, parseInt(base.leadTime) || 4);
  return base;
}

function generateGenericPart(mpn: string): PartData {
  return {
    mpn: mpn.trim().toUpperCase(),
    manufacturer: 'Unknown',
    description: 'Unrecognized part — heuristic analysis applied',
    family: 'Unknown Family',
    package: 'Unknown',
    lifecycle: 'Unknown',
    status: 'active',
    compliance: { rohs: 75, reach: 70, reliability: 65 },
    leadTime: '12 weeks',
    cadAvailable: false,
    componentType: 'generic',
    distributors: [],
  };
}

export async function runExtractionStages(
  mpn: string,
  onStage: (stage: ExtractionStage) => void,
): Promise<PartData> {
  onStage('lexical');
  await delay(400);
  onStage('predicted');
  await delay(600);
  onStage('crossref');
  await delay(800);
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
    await delay(500 + i * 300);
    copy[i] = { ...copy[i], status: 'resolved' };
    onUpdate([...copy]);
  }
}

export async function fetchDatasheet(_mpn: string): Promise<{ url: string; pages: number }> {
  await delay(1200);
  return { url: '#mock-datasheet', pages: 24 };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
