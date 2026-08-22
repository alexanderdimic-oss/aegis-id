import type { DistributorResult } from '../types';
import './DistributorPing.css';

interface DistributorPingProps {
  distributors: DistributorResult[];
}

export function DistributorPing({ distributors }: DistributorPingProps) {
  if (!distributors.length) return null;

  return (
    <div className="distributor-ping">
      <h3 className="dp-title">Distributor Ping</h3>
      <div className="dp-grid">
        {distributors.map((d) => (
          <div
            key={d.name}
            className={`dp-card ${d.status}`}
          >
            <div className="dp-header">
              <span className="dp-name">{d.name}</span>
              <span className={`dp-status-dot ${d.status}`} />
            </div>
            {d.status === 'pending' ? (
              <div className="dp-loading">
                <div className="dp-pulse-bar" />
                <span>Pinging…</span>
              </div>
            ) : (
              <>
                <div className="dp-row">
                  <span>Stock</span>
                  <strong>{d.stock.toLocaleString()}</strong>
                </div>
                <div className="dp-row">
                  <span>Price</span>
                  <strong>{d.price}</strong>
                </div>
                <div className="dp-row">
                  <span>Lead</span>
                  <strong>{d.leadTime}</strong>
                </div>
                {d.pcn && (
                  <div className="dp-pcn">{d.pcn}</div>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
