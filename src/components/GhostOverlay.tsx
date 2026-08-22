import { useState } from 'react';
import type { GhostDetection } from '../types';
import './GhostOverlay.css';

const detections: GhostDetection[] = [
  { id: '1', mpn: 'SN74HC04N', x: 12, y: 18, width: 22, height: 6, leadTime: '4 weeks', lifecycle: 'Active', manufacturer: 'TI' },
  { id: '2', mpn: 'GRM188R71H104KA93D', x: 38, y: 42, width: 28, height: 5, leadTime: '12 weeks', lifecycle: 'Active', manufacturer: 'Murata' },
  { id: '3', mpn: 'STM32F103C8T6', x: 55, y: 65, width: 24, height: 7, leadTime: '6 weeks', lifecycle: 'Active', manufacturer: 'ST' },
  { id: '4', mpn: 'LM358N', x: 72, y: 28, width: 16, height: 5, leadTime: '8 weeks', lifecycle: 'NRND', manufacturer: 'TI/ON' },
  { id: '5', mpn: 'NE555P', x: 20, y: 72, width: 14, height: 5, leadTime: '26 weeks', lifecycle: 'EOL', manufacturer: 'TI' },
];

interface GhostOverlayProps {
  onSelectPart: (mpn: string) => void;
}

export function GhostOverlay({ onSelectPart }: GhostOverlayProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [scanning, setScanning] = useState(true);

  return (
    <div className="ghost-overlay">
      <div className="ghost-header">
        <h2>Ghost Overlay — OCR Mode</h2>
        <div className="ghost-controls">
          <button
            className={`ghost-scan-btn ${scanning ? 'active' : ''}`}
            onClick={() => setScanning(!scanning)}
          >
            {scanning ? '● Scanning' : '○ Paused'}
          </button>
        </div>
      </div>

      <div className="ghost-viewport">
        <div className="ghost-pcb">
          <svg viewBox="0 0 400 300" className="pcb-svg">
            <rect width="400" height="300" fill="#0a1628" rx="8" />
            <rect x="20" y="20" width="360" height="260" fill="none" stroke="#1a3a5c" strokeWidth="1" rx="4" />
            {/* Traces */}
            {Array.from({ length: 20 }).map((_, i) => (
              <line
                key={`h${i}`}
                x1={30 + (i % 5) * 70}
                y1={40 + Math.floor(i / 5) * 55}
                x2={80 + (i % 5) * 70}
                y2={40 + Math.floor(i / 5) * 55}
                stroke="#1e4a6e"
                strokeWidth="1.5"
              />
            ))}
            {/* Pads */}
            {Array.from({ length: 30 }).map((_, i) => (
              <circle
                key={`p${i}`}
                cx={45 + (i % 10) * 35}
                cy={50 + Math.floor(i / 10) * 80}
                r="3"
                fill="#2a5a8c"
              />
            ))}
            {/* IC outlines */}
            <rect x="48" y="54" width="88" height="18" fill="none" stroke="#2a5a8c" strokeWidth="1" rx="2" />
            <rect x="152" y="126" width="112" height="15" fill="none" stroke="#2a5a8c" strokeWidth="1" rx="2" />
            <rect x="220" y="84" width="96" height="21" fill="none" stroke="#2a5a8c" strokeWidth="1" rx="2" />
            <rect x="80" y="216" width="56" height="15" fill="none" stroke="#2a5a8c" strokeWidth="1" rx="2" />
            <rect x="288" y="54" width="64" height="15" fill="none" stroke="#2a5a8c" strokeWidth="1" rx="2" />
          </svg>

          {scanning && <div className="ghost-scanline" />}

          {detections.map((d) => (
            <div
              key={d.id}
              className={`ghost-bbox ${hovered === d.id ? 'hovered' : ''} ${d.lifecycle === 'EOL' ? 'eol' : d.lifecycle === 'NRND' ? 'conflict' : ''}`}
              style={{
                left: `${d.x}%`,
                top: `${d.y}%`,
                width: `${d.width}%`,
                height: `${d.height}%`,
              }}
              onMouseEnter={() => setHovered(d.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSelectPart(d.mpn)}
            >
              <span className="bbox-label">{d.mpn}</span>
              {hovered === d.id && (
                <div className="ghost-hud">
                  <div className="hud-mfr">{d.manufacturer}</div>
                  <div className="hud-row">
                    <span>Lead:</span> <strong>{d.leadTime}</strong>
                  </div>
                  <div className="hud-row">
                    <span>Status:</span>{' '}
                    <strong className={d.lifecycle === 'EOL' ? 'eol' : d.lifecycle === 'NRND' ? 'conflict' : ''}>
                      {d.lifecycle}
                    </strong>
                  </div>
                  <button className="hud-action" onClick={(e) => { e.stopPropagation(); onSelectPart(d.mpn); }}>
                    Analyze →
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="ghost-sidebar">
          <h3>Detected Components</h3>
          {detections.map((d) => (
            <button
              key={d.id}
              className={`ghost-list-item ${hovered === d.id ? 'active' : ''}`}
              onMouseEnter={() => setHovered(d.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSelectPart(d.mpn)}
            >
              <span className="gli-mpn">{d.mpn}</span>
              <span className="gli-mfr">{d.manufacturer}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
