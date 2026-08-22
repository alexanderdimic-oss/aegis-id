import { useRef, useCallback } from 'react';
import { PatternHighlighter } from './PatternHighlighter';
import type { Segment, PartStatus } from '../types';
import './Iris.css';

interface IrisProps {
  value: string;
  segments: Segment[];
  status: PartStatus;
  spinning: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onFileDrop: (file: File) => void;
}

export function Iris({
  value,
  segments,
  status,
  spinning,
  onChange,
  onSubmit,
  onFileDrop,
}: IrisProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) onFileDrop(file);
    },
    [onFileDrop],
  );

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  return (
    <div
      className={`iris-container ${spinning ? 'spinning' : ''} status-${status}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <div className="iris-outer-ring" />
      <div className="iris-mid-ring" />
      <div className="iris-inner-ring" />
      <div className="iris-glow" />

      <div className="iris-core">
        <div className="iris-label">THE IRIS</div>
        <PatternHighlighter
          value={value}
          segments={segments}
          onChange={onChange}
          onSubmit={onSubmit}
          status={status}
          placeholder="Drop Part ID, photo, or PDF…"
        />
        <div className="iris-actions">
          <button
            className="iris-btn"
            onClick={() => fileRef.current?.click()}
            title="Upload image or PDF"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
            </svg>
            Upload
          </button>
          <button className="iris-btn iris-btn-primary" onClick={onSubmit}>
            Analyze
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,.pdf"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFileDrop(f);
          }}
        />
      </div>

      <div className="iris-particles">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="iris-particle" style={{ '--i': i } as React.CSSProperties} />
        ))}
      </div>
    </div>
  );
}
