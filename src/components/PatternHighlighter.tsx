import { useState, useRef, useCallback } from 'react';
import type { Segment } from '../types';
import { getSegmentColor } from '../services/patternEngine';
import './PatternHighlighter.css';

interface PatternHighlighterProps {
  value: string;
  segments: Segment[];
  onChange: (value: string) => void;
  onSubmit: () => void;
  status?: 'active' | 'conflict' | 'eol';
  placeholder?: string;
}

export function PatternHighlighter({
  value,
  segments,
  onChange,
  onSubmit,
  status = 'active',
  placeholder = 'Enter Part ID…',
}: PatternHighlighterProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') onSubmit();
    },
    [onSubmit],
  );

  const renderHighlighted = () => {
    if (!value) return null;
    const chars = value.split('');
    const segmentMap = new Map<number, Segment>();
    segments.forEach((seg) => {
      for (let i = seg.start; i < seg.end; i++) {
        segmentMap.set(i, seg);
      }
    });

    return chars.map((char, i) => {
      const seg = segmentMap.get(i);
      const color = seg ? getSegmentColor(seg.category, status) : 'transparent';
      return (
        <span
          key={i}
          className="ph-char"
          style={{
            borderBottomColor: color,
            textShadow: seg ? `0 0 8px ${color}` : undefined,
          }}
          title={seg?.meaning}
        >
          {char}
        </span>
      );
    });
  };

  return (
    <div className={`pattern-highlighter ${focused ? 'focused' : ''} status-${status}`}>
      <div className="ph-display" aria-hidden="true">
        {renderHighlighted()}
      </div>
      <input
        ref={inputRef}
        className="ph-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        spellCheck={false}
        autoComplete="off"
      />
      {segments.length > 0 && (
        <div className="ph-segments">
          {segments.map((seg, i) => (
            <span
              key={i}
              className="ph-segment-chip"
              style={{ borderColor: getSegmentColor(seg.category, status) }}
            >
              <strong style={{ color: getSegmentColor(seg.category, status) }}>
                {seg.text}
              </strong>
              <span className="ph-segment-meaning">{seg.meaning}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
