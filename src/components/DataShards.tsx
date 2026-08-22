import type { PartData } from '../types';
import './DataShards.css';

interface DataShardsProps {
  part: PartData | null;
  visible: boolean;
}

const leftShards = [
  { key: 'manufacturer', label: 'Manufacturer', icon: '🏭' },
  { key: 'package', label: 'Package', icon: '📦' },
  { key: 'leadTime', label: 'Lead Time', icon: '⏱' },
] as const;

const rightShards = [
  { key: 'family', label: 'Family', icon: '⚡' },
  { key: 'lifecycle', label: 'Lifecycle', icon: '🔄' },
  { key: 'description', label: 'Description', icon: '📋' },
] as const;

function ShardCard({
  label,
  icon,
  value,
  statusClass,
  delay,
}: {
  label: string;
  icon: string;
  value: string;
  statusClass: string;
  delay: number;
}) {
  return (
    <div
      className={`data-shard ${statusClass}`}
      style={{ '--delay': `${delay}s` } as React.CSSProperties}
    >
      <div className="shard-icon">{icon}</div>
      <div className="shard-label">{label}</div>
      <div className="shard-value">{value}</div>
    </div>
  );
}

export function DataShards({ part, visible }: DataShardsProps) {
  if (!part || !visible) return null;

  const statusClass = `shard-status-${part.status}`;
  const specEntries = part.specs ? Object.entries(part.specs) : [];

  return (
    <div className="data-shards-layout" aria-label="Part intelligence shards">
      <div className="shards-column shards-left">
        {leftShards.map((cfg, i) => (
          <ShardCard
            key={cfg.key}
            label={cfg.label}
            icon={cfg.icon}
            value={part[cfg.key as keyof PartData] as string}
            statusClass={statusClass}
            delay={i * 0.08}
          />
        ))}
      </div>

      <div className="shards-column shards-right">
        {rightShards.map((cfg, i) => (
          <ShardCard
            key={cfg.key}
            label={cfg.label}
            icon={cfg.icon}
            value={part[cfg.key as keyof PartData] as string}
            statusClass={statusClass}
            delay={(i + leftShards.length) * 0.08}
          />
        ))}
      </div>

      {specEntries.length > 0 && (
        <div className="shards-spec-strip">
          {specEntries.map(([k, v], i) => (
            <div
              key={k}
              className={`data-shard shard-spec ${statusClass}`}
              style={{ '--delay': `${(i + 6) * 0.08}s` } as React.CSSProperties}
            >
              <div className="shard-label">{k}</div>
              <div className="shard-value">{v}</div>
            </div>
          ))}
        </div>
      )}

      {part.conflictNote && (
        <div className="shard-conflict-banner">{part.conflictNote}</div>
      )}
    </div>
  );
}
