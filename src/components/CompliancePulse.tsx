import type { PartData } from '../types';
import './CompliancePulse.css';

interface CompliancePulseProps {
  part: PartData | null;
}

function Gauge({ label, value, color }: { label: string; value: number; color: string }) {
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="pulse-gauge">
      <svg viewBox="0 0 120 120" className="gauge-svg">
        <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
        <circle
          cx="60" cy="60" r="54"
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 60 60)"
          className="gauge-arc"
        />
        <text x="60" y="56" textAnchor="middle" className="gauge-value">{value}%</text>
        <text x="60" y="72" textAnchor="middle" className="gauge-label">{label}</text>
      </svg>
      <div className="gauge-heartbeat" style={{ '--hb-color': color } as React.CSSProperties}>
        <svg viewBox="0 0 100 20" className="heartbeat-line">
          <polyline
            points="0,10 15,10 20,2 25,18 30,10 45,10 50,5 55,15 60,10 75,10 80,3 85,17 90,10 100,10"
            fill="none"
            stroke={color}
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </div>
  );
}

export function CompliancePulse({ part }: CompliancePulseProps) {
  const compliance = part?.compliance ?? { rohs: 85, reach: 80, reliability: 75 };
  const status = part?.status ?? 'active';

  const statusColor =
    status === 'eol' ? 'var(--color-eol)' :
    status === 'conflict' ? 'var(--color-conflict)' :
    'var(--accent-cyan)';

  return (
    <div className="compliance-pulse">
      <div className="cp-header">
        <h2>Compliance Pulse</h2>
        <span className="cp-part">{part?.mpn ?? 'Awaiting input…'}</span>
      </div>

      <div className="cp-quadrant">
        <Gauge label="RoHS" value={compliance.rohs} color="#00e676" />
        <Gauge label="REACH" value={compliance.reach} color="#40c4ff" />
        <Gauge label="Reliability" value={compliance.reliability} color={statusColor} />
      </div>

      <div className="cp-details">
        <div className="cp-detail-card">
          <h4>Supply Chain Health</h4>
          <div className="cp-bar-container">
            <div className="cp-bar" style={{ width: `${compliance.reliability}%`, background: statusColor }} />
          </div>
          <p className="cp-detail-text">
            {compliance.reliability >= 90
              ? 'Strong manufacturer reliability. Low disruption risk.'
              : compliance.reliability >= 70
              ? 'Moderate risk. Monitor PCN alerts and lead times.'
              : 'Elevated risk. Consider qualified alternatives.'}
          </p>
        </div>

        <div className="cp-detail-card">
          <h4>Regulatory Status</h4>
          <div className="cp-badges">
            <span className={`cp-badge ${compliance.rohs >= 95 ? 'pass' : 'warn'}`}>
              RoHS {compliance.rohs >= 95 ? '✓' : '⚠'}
            </span>
            <span className={`cp-badge ${compliance.reach >= 90 ? 'pass' : 'warn'}`}>
              REACH {compliance.reach >= 90 ? '✓' : '⚠'}
            </span>
            {part?.lifecycle === 'NRND' && (
              <span className="cp-badge fail">NRND</span>
            )}
            {part?.lifecycle === 'EOL' && (
              <span className="cp-badge fail">EOL</span>
            )}
          </div>
        </div>

        <div className="cp-detail-card">
          <h4>Mock Delay Data</h4>
          <div className="cp-delay-rows">
            <div className="cp-delay-row">
              <span>Fabrication</span>
              <span className="cp-delay-val">+2.1 days</span>
            </div>
            <div className="cp-delay-row">
              <span>Distribution</span>
              <span className="cp-delay-val">+0.8 days</span>
            </div>
            <div className="cp-delay-row">
              <span>Customs</span>
              <span className="cp-delay-val">+1.4 days</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
