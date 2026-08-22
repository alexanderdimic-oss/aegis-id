import { useState } from 'react';
import { mockParts } from '../data/mockParts';
import './PartIdHover.css';

interface PartIdHoverProps {
  mpn: string;
}

export function PartIdHover({ mpn }: PartIdHoverProps) {
  const [hovered, setHovered] = useState(false);
  const part = mockParts[mpn];

  return (
    <span
      className="part-id-hover"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span className="pih-text">{mpn}</span>
      {hovered && part && (
        <div className="pih-popup">
          <div className="pih-mfr">{part.manufacturer}</div>
          <div className="pih-desc">{part.description}</div>
          <div className="pih-meta">
            <span>{part.package}</span>
            <span className={`pih-lifecycle pih-${part.status}`}>{part.lifecycle}</span>
          </div>
        </div>
      )}
    </span>
  );
}
