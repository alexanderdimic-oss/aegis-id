export type PartStatus = 'active' | 'conflict' | 'eol';

export interface Segment {
  text: string;
  start: number;
  end: number;
  meaning: string;
  category: 'manufacturer' | 'family' | 'function' | 'package' | 'value' | 'size' | 'tolerance' | 'unknown';
}

export interface PartData {
  mpn: string;
  manufacturer: string;
  manufacturerLogo?: string;
  description: string;
  family: string;
  package: string;
  lifecycle: string;
  status: PartStatus;
  conflictNote?: string;
  compliance: {
    rohs: number;
    reach: number;
    reliability: number;
  };
  distributors: DistributorResult[];
  leadTime: string;
  alternatives?: string[];
  cadAvailable: boolean;
  componentType?: 'ic' | 'capacitor' | 'resistor' | 'generic';
  specs?: Record<string, string>;
}

export interface DistributorResult {
  name: string;
  stock: number;
  price: string;
  leadTime: string;
  status: 'pending' | 'resolved' | 'error';
  pcn?: string;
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
