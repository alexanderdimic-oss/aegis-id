import { useMemo } from 'react';
import { findSimilar } from '../services/levenshtein';
import { allKnownMpns, mockParts } from '../data/mockParts';
import './SimilarityMatrix.css';

interface SimilarityMatrixProps {
  targetMpn: string;
  onSelect: (mpn: string) => void;
}

export function SimilarityMatrix({ targetMpn, onSelect }: SimilarityMatrixProps) {
  const matches = useMemo(
    () => findSimilar(targetMpn || 'SN74HC04N', allKnownMpns, 6),
    [targetMpn],
  );

  const center = targetMpn || 'SN74HC04N';

  return (
    <div className="similarity-matrix">
      <div className="sim-header">
        <h2>Similarity Matrix</h2>
        <span className="sim-subtitle">Neural-web proximity analysis</span>
      </div>

      <div className="sim-canvas">
        <svg className="sim-connections" viewBox="0 0 600 500">
          {matches.map((m, i) => {
            const angle = (i / matches.length) * Math.PI * 2 - Math.PI / 2;
            const cx = 300 + Math.cos(angle) * 180;
            const cy = 250 + Math.sin(angle) * 160;
            const opacity = m.confidence / 100;
            return (
              <g key={m.mpn}>
                <line
                  x1="300" y1="250"
                  x2={cx} y2={cy}
                  stroke={`rgba(0, 229, 255, ${opacity * 0.4})`}
                  strokeWidth={opacity * 2}
                  className="sim-line"
                />
                <circle
                  cx={cx} cy={cy} r={20 + m.confidence * 0.15}
                  fill={`rgba(0, 229, 255, ${opacity * 0.15})`}
                  stroke={`rgba(0, 229, 255, ${opacity * 0.6})`}
                  strokeWidth="1"
                  className="sim-node-circle"
                  onClick={() => onSelect(m.mpn)}
                />
              </g>
            );
          })}
          <circle cx="300" cy="250" r="40" fill="rgba(0, 229, 255, 0.2)" stroke="var(--accent-cyan)" strokeWidth="2" />
        </svg>

        <div className="sim-center-node">
          <div className="sim-target-label">TARGET</div>
          <div className="sim-target-mpn">{center}</div>
        </div>

        {matches.map((m, i) => {
          const angle = (i / matches.length) * Math.PI * 2 - Math.PI / 2;
          const x = 50 + Math.cos(angle) * 36;
          const y = 50 + Math.sin(angle) * 32;
          const part = mockParts[m.mpn];

          return (
            <button
              key={m.mpn}
              className="sim-orbit-node"
              style={{ left: `${x}%`, top: `${y}%` }}
              onClick={() => onSelect(m.mpn)}
            >
              <div className="son-mpn">{m.mpn}</div>
              <div className="son-confidence">{m.confidence}% match</div>
              {part && <div className="son-mfr">{part.manufacturer}</div>}
              <div className="son-dist">Δ{m.distance}</div>
            </button>
          );
        })}
      </div>

      <div className="sim-suggestions">
        <span className="sim-did-you-mean">Did you mean…</span>
        {matches.slice(0, 4).map((m) => (
          <button key={m.mpn} className="sim-suggestion-chip" onClick={() => onSelect(m.mpn)}>
            {m.mpn}
            <span className="sim-chip-conf">{m.confidence}%</span>
          </button>
        ))}
      </div>
    </div>
  );
}
