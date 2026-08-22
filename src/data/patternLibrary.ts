import type { Segment } from '../types';

export interface PatternRule {
  manufacturer: string;
  prefix: string;
  regex: RegExp;
  segments: Array<{
    group: number;
    meaning: string | ((match: string) => string);
    category: Segment['category'];
  }>;
}

const tiFamilyMap: Record<string, string> = {
  HC: 'High-speed CMOS Logic',
  HCT: 'High-speed CMOS TTL-compatible',
  LS: 'Low-power Schottky TTL',
  AC: 'Advanced CMOS',
  LVC: 'Low-voltage CMOS',
};

const tiFunctionMap: Record<string, string> = {
  '00': 'Quad 2-input NAND',
  '02': 'Quad 2-input NOR',
  '04': 'Hex Inverter',
  '08': 'Quad 2-input AND',
  '14': 'Hex Schmitt Trigger Inverter',
  '32': 'Quad 2-input OR',
  '74': 'Dual D Flip-Flop',
  '86': 'Quad 2-input XOR',
};

const tiPackageMap: Record<string, string> = {
  N: 'PDIP',
  D: 'SOIC',
  DR: 'SOIC (tape)',
  PW: 'TSSOP',
  DB: 'SSOP',
  RGY: 'VQFN',
};

export const patternRules: PatternRule[] = [
  {
    manufacturer: 'Texas Instruments',
    prefix: 'SN74',
    regex: /^(SN)(74)([A-Z]{1,3})(\d{2})([A-Z0-9]{0,4})$/i,
    segments: [
      { group: 1, meaning: 'Texas Instruments', category: 'manufacturer' },
      { group: 2, meaning: '74-Series Logic', category: 'family' },
      { group: 3, meaning: (m) => tiFamilyMap[m.toUpperCase()] ?? `${m.toUpperCase()} Logic Family`, category: 'family' },
      { group: 4, meaning: (m) => tiFunctionMap[m] ?? `Function Code ${m}`, category: 'function' },
      { group: 5, meaning: (m) => m ? (tiPackageMap[m.toUpperCase()] ?? `Package ${m}`) : 'Standard Package', category: 'package' },
    ],
  },
  {
    manufacturer: 'Murata',
    prefix: 'GRM',
    regex: /^(GRM)(\d{3})([A-Z])(\d{2})([A-Z])(\d+)([A-Z])([A-Z0-9]{2,4})([A-Z]?)$/i,
    segments: [
      { group: 1, meaning: 'Murata', category: 'manufacturer' },
      { group: 2, meaning: (m) => `Size ${m[0]}${m[1]}.${m[2]}mm`, category: 'size' },
      { group: 3, meaning: 'Temperature Characteristic', category: 'value' },
      { group: 4, meaning: 'Rated Voltage', category: 'value' },
      { group: 5, meaning: 'Capacitance Tolerance', category: 'tolerance' },
      { group: 6, meaning: (m) => decodeMurataCapacitance(m), category: 'value' },
      { group: 7, meaning: 'Voltage Code', category: 'value' },
      { group: 8, meaning: 'Tolerance / Finish', category: 'tolerance' },
      { group: 9, meaning: 'Packaging', category: 'package' },
    ],
  },
  {
    manufacturer: 'STMicroelectronics',
    prefix: 'STM32',
    regex: /^(STM32)([A-Z])(\d{3})([A-Z])([A-Z])(\d+)$/i,
    segments: [
      { group: 1, meaning: 'STMicroelectronics', category: 'manufacturer' },
      { group: 2, meaning: 'Product Line', category: 'family' },
      { group: 3, meaning: 'Flash/RAM Size Code', category: 'function' },
      { group: 4, meaning: 'Package Type', category: 'package' },
      { group: 5, meaning: 'Temperature Range', category: 'value' },
      { group: 6, meaning: 'Variant Options', category: 'function' },
    ],
  },
  {
    manufacturer: 'Analog Devices',
    prefix: 'AD',
    regex: /^(AD)([A-Z]?\d{3,4})([A-Z]{0,3})$/i,
    segments: [
      { group: 1, meaning: 'Analog Devices', category: 'manufacturer' },
      { group: 2, meaning: 'Product Number', category: 'function' },
      { group: 3, meaning: (m) => m ? `Package/Grade ${m}` : 'Standard Grade', category: 'package' },
    ],
  },
  {
    manufacturer: 'Microchip',
    prefix: 'AT',
    regex: /^(AT)(mega|tiny)?(\d+[A-Z]?\d*)([A-Z]{0,3})$/i,
    segments: [
      { group: 1, meaning: 'Microchip Technology', category: 'manufacturer' },
      { group: 2, meaning: (m) => m ? `${m} Series MCU` : 'Microcontroller', category: 'family' },
      { group: 3, meaning: 'Part Number', category: 'function' },
      { group: 4, meaning: (m) => m ? `Package ${m}` : 'Standard Package', category: 'package' },
    ],
  },
  {
    manufacturer: 'Vishay',
    prefix: 'CRCW',
    regex: /^(CRCW)(\d{4})([A-Z0-9]{2,5})$/i,
    segments: [
      { group: 1, meaning: 'Vishay Dale', category: 'manufacturer' },
      { group: 2, meaning: (m) => `Size ${m[0]}${m[1]}.${m[2]}${m[3]}mm`, category: 'size' },
      { group: 3, meaning: 'Resistance / Tolerance Code', category: 'value' },
    ],
  },
];

function decodeMurataCapacitance(code: string): string {
  if (code.length <= 2) return `${code} pF`;
  const significant = parseInt(code.slice(0, code.length - 1), 10);
  const exponent = parseInt(code.slice(-1), 10);
  const valuePf = significant * Math.pow(10, exponent);
  if (valuePf >= 1_000_000) return `${valuePf / 1_000_000} µF`;
  if (valuePf >= 1_000) return `${valuePf / 1_000} nF`;
  return `${valuePf} pF`;
}

export const manufacturerPrefixes: Record<string, string> = {
  SN: 'Texas Instruments',
  GRM: 'Murata',
  STM32: 'STMicroelectronics',
  STM: 'STMicroelectronics',
  AD: 'Analog Devices',
  AT: 'Microchip',
  CRCW: 'Vishay',
  LM: 'Texas Instruments',
  MAX: 'Maxim Integrated',
  LTC: 'Analog Devices',
  TPS: 'Texas Instruments',
  TLV: 'Texas Instruments',
  NE: 'Texas Instruments',
  CD: 'Texas Instruments',
  XC: 'Xilinx',
  EP: 'Intel/Altera',
};
