export type PartStatus = 'active' | 'conflict' | 'eol';

export interface Segment {
  text: string;
  start: number;
  end: number;
  meaning: string;
  category: 'manufacturer' | 'family' | 'function' | 'package' | 'value' | 'size' | 'tolerance' | 'unknown';
}

export interface SpecEntry {
  key: string;
  value: string;
  unit?: string;
  group: 'electrical' | 'mechanical' | 'thermal' | 'application' | 'logic';
}

export interface PcnRecord {
  id: string;
  date: string;
  type: 'die-shrink' | 'process' | 'packaging' | 'eol' | 'datasheet' | 'form-fit';
  summary: string;
}

export interface SecondSource {
  mpn: string;
  manufacturer: string;
  fit: 'drop-in' | 'functional' | 'pin-compatible' | 'close';
  notes: string;
}

export interface PriceBreak {
  qty: number;
  unitPrice: string;
}

export interface CadAssets {
  step: boolean;
  footprint: boolean;
  symbol: boolean;
}

export interface DatasheetMeta {
  title: string;
  revision: string;
  date: string;
  pages: number;
  url: string;
}

export interface InventoryContext {
  lastUsed: string;
  qty: number;
  projects: string[];
  abcClass: 'A' | 'B' | 'C';
}

export interface DistributorResult {
  name: string;
  stock: number;
  price: string;
  leadTime: string;
  status: 'pending' | 'resolved' | 'error';
  pcn?: string;
  authorized: boolean;
  packaging: string;
  moq: number;
  sku?: string;
}

export interface PartData {
  mpn: string;
  manufacturer: string;
  manufacturerLogo?: string;
  originBrand?: string;
  description: string;
  family: string;
  series?: string;
  category?: string;
  package: string;
  packageCode?: string;
  pinCount?: number;
  mountType?: string;
  lifecycle: string;
  status: PartStatus;
  conflictNote?: string;
  compliance: {
    rohs: number;
    reach: number;
    reliability: number;
    aecq?: string;
    halogenFree?: boolean;
  };
  certifications?: string[];
  distributors: DistributorResult[];
  leadTime: string;
  leadTimeWeeks?: number;
  factoryLeadWeeks?: number;
  alternatives?: string[];
  secondSources?: SecondSource[];
  cadAvailable: boolean;
  cad?: CadAssets;
  componentType?: 'ic' | 'capacitor' | 'resistor' | 'generic';
  specs?: Record<string, string>;
  specEntries?: SpecEntry[];
  datasheet?: DatasheetMeta;
  pcnHistory?: PcnRecord[];
  applications?: string[];
  tags?: string[];
  countryOfOrigin?: string;
  moistureSensitivity?: string;
  esdClass?: string;
  operatingTemp?: string;
  riskScore?: number;
  riskLabel?: string;
  introYear?: number;
  lastPcnDate?: string;
  moq?: number;
  priceBreaks?: PriceBreak[];
  inventory?: InventoryContext;
  dimensions?: string;
  isolationClass?: string;
}

export interface InventorySuggestion {
  mpn: string;
  manufacturer: string;
  lastUsed: string;
  qty: number;
}

export type ExtractionStage = 'idle' | 'lexical' | 'predicted' | 'crossref' | 'complete';

export type ViewMode = 'orbital' | 'ghost' | 'similarity' | 'compliance';

export interface ChatMessage {
  id: string;
  role: 'user' | 'system';
  text: string;
  timestamp: number;
}

export interface SimilarityNode {
  mpn: string;
  manufacturer: string;
  distance: number;
  confidence: number;
}

export interface GhostDetection {
  id: string;
  mpn: string;
  x: number;
  y: number;
  width: number;
  height: number;
  leadTime: string;
  lifecycle: string;
  manufacturer: string;
}

export interface IntelligencePack {
  extractedAt: string;
  source: 'aegis-id-mock';
  part: PartData;
  segments: Segment[];
  fieldsPopulated: number;
  fieldCoverage: string[];
}
