import type { Segment } from '../types';
import { patternRules, manufacturerPrefixes } from '../data/patternLibrary';

export function parseMpn(mpn: string): Segment[] {
  const cleaned = mpn.trim().toUpperCase();
  if (!cleaned) return [];

  for (const rule of patternRules) {
    const match = cleaned.match(rule.regex);
    if (match) {
      let offset = 0;
      return rule.segments.map((seg) => {
        const text = match[seg.group] ?? '';
        const meaning = typeof seg.meaning === 'function' ? seg.meaning(text) : seg.meaning;
        const start = offset;
        offset += text.length;
        return {
          text,
          start,
          end: start + text.length,
          meaning,
          category: seg.category,
        };
      }).filter((s) => s.text.length > 0);
    }
  }

  return heuristicParse(cleaned);
}

function heuristicParse(mpn: string): Segment[] {
  const segments: Segment[] = [];
  let pos = 0;

  const prefixes = Object.keys(manufacturerPrefixes).sort((a, b) => b.length - a.length);
  for (const prefix of prefixes) {
    if (mpn.startsWith(prefix)) {
      segments.push({
        text: mpn.slice(0, prefix.length),
        start: 0,
        end: prefix.length,
        meaning: manufacturerPrefixes[prefix],
        category: 'manufacturer',
      });
      pos = prefix.length;
      break;
    }
  }

  const remainder = mpn.slice(pos);
  if (remainder.length >= 2) {
    const mid = Math.ceil(remainder.length / 2);
    segments.push({
      text: remainder.slice(0, mid),
      start: pos,
      end: pos + mid,
      meaning: 'Family / Series Code',
      category: 'family',
    });
    if (remainder.length > mid) {
      segments.push({
        text: remainder.slice(mid),
        start: pos + mid,
        end: mpn.length,
        meaning: 'Package / Variant',
        category: 'package',
      });
    }
  } else if (remainder) {
    segments.push({
      text: remainder,
      start: pos,
      end: mpn.length,
      meaning: 'Variant Code',
      category: 'unknown',
    });
  }

  return segments;
}

export function getSegmentColor(category: Segment['category'], status?: string): string {
  if (status === 'eol') return 'var(--color-eol)';
  if (status === 'conflict') return 'var(--color-conflict)';
  switch (category) {
    case 'manufacturer': return 'var(--seg-mfr)';
    case 'family': return 'var(--seg-family)';
    case 'function': return 'var(--seg-function)';
    case 'package': return 'var(--seg-package)';
    case 'value': return 'var(--seg-value)';
    case 'size': return 'var(--seg-size)';
    case 'tolerance': return 'var(--seg-tolerance)';
    default: return 'var(--seg-unknown)';
  }
}
