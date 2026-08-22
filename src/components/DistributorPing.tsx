import type { DistributorResult } from '../types';
import './DistributorPing.css';

interface DistributorPingProps {
  distributors: DistributorResult[];
}

export function DistributorPing({ distributors }: DistributorPingProps) {
  if (!distributors.length) return null;

  return (
    <div className="distributor-ping">
      <div className="dp-title-row">
        <h3 className="dp-title">Distributor crawl</h3>
        <span className="dp-live">live mock</span>
      </div>
      <div className="dp-grid">
        {distributors.map((d, i) => (
          <div
            key={d.name}
            className={`dp-card ${d.status}`}
            style={{ '--i': i } as React.CSSProperties}
          >
            <div className="dp-header">
              <span className="dp-name">{d.name}</span>
              <span className={`dp-status-dot ${d.status}`} />
            </div>
            {d.status === 'pending' ? (
              <div className="dp-loading">
                <div className="dp-pulse-bar" />
                <span>Pinging authorized channel…</span>
              </div>
            ) : (
              <>
                <div className="dp-row"><span>Stock</span><strong>{d.stock.toLocaleString()}</strong></div>
                <div className="dp-row"><span>Price</span><strong>{d.price}</strong></div>
                <div className="dp-row"><span>Lead</span><strong>{d.leadTime}</strong></div>
                <div className="dp-row"><span>Pack</span><strong>{d.packaging}</strong></div>
                {d.pcn && <div className="dp-pcn">{d.pcn}</div>}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
