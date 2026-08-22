import { useState } from 'react';
import { lookupPart } from '../services/partLookup';
import './PartIdHover.css';

interface PartIdHoverProps {
  mpn: string;
}

export function PartIdHover({ mpn }: PartIdHoverProps) {
  const [hovered, setHovered] = useState(false);
  const part = lookupPart(mpn);

  return (
    <span
      className="part-id-hover"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span className="pih-text">{mpn}</span>
      {hovered && (
        <div className="pih-popup">
          <div className="pih-mfr">{part.manufacturer}</div>
          <div className="pih-desc">{part.description}</div>
          <div className="pih-meta">
            <span>{part.package}</span>
            <span className={`pih-lifecycle pih-${part.status}`}>{part.lifecycle}</span>
          </div>
          {part.leadTime && (
            <div className="pih-extra">{part.leadTime} · risk {part.riskLabel}</div>
          )}
        </div>
      )}
    </span>
  );
}
