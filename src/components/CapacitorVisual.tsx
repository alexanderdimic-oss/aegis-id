import './CapacitorVisual.css';

interface CapacitorVisualProps {
  visible: boolean;
  specs?: Record<string, string>;
  onDownloadCad: () => void;
}

export function CapacitorVisual({ visible, specs, onDownloadCad }: CapacitorVisualProps) {
  if (!visible) return null;

  return (
    <div className="capacitor-visual">
      <div className="cap-3d-scene">
        <div className="cap-body">
          <div className="cap-top" />
          <div className="cap-side cap-side-front" />
          <div className="cap-side cap-side-back" />
          <div className="cap-side cap-side-left" />
          <div className="cap-side cap-side-right" />
          <div className="cap-terminal cap-terminal-left" />
          <div className="cap-terminal cap-terminal-right" />
        </div>
      </div>

      {specs && (
        <div className="cap-specs">
          {Object.entries(specs).map(([k, v]) => (
            <div key={k} className="cap-spec-row">
              <span>{k}</span>
              <strong>{v}</strong>
            </div>
          ))}
        </div>
      )}

      <button className="cap-cad-btn" onClick={onDownloadCad}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
        </svg>
        Download CAD
      </button>
    </div>
  );
}
