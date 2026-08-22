import type { PartData } from '../types';
import './DataShards.css';

interface DataShardsProps {
  part: PartData | null;
  visible: boolean;
}

const shardConfig = [
  { key: 'manufacturer', label: 'Manufacturer', icon: '🏭' },
  { key: 'family', label: 'Family', icon: '⚡' },
  { key: 'package', label: 'Package', icon: '📦' },
  { key: 'lifecycle', label: 'Lifecycle', icon: '🔄' },
  { key: 'leadTime', label: 'Lead Time', icon: '⏱' },
  { key: 'description', label: 'Description', icon: '📋' },
] as const;

export function DataShards({ part, visible }: DataShardsProps) {
  if (!part || !visible) return null;

  const statusClass = `shard-status-${part.status}`;

  return (
    <div className="data-shards-scene">
      {shardConfig.map((cfg, i) => {
        const value = part[cfg.key as keyof PartData] as string;
        const angle = (i / shardConfig.length) * 180 - 90;
        const radius = 320;
        const x = Math.cos((angle * Math.PI) / 180) * radius;
        const y = Math.sin((angle * Math.PI) / 180) * radius * 0.4;
        const z = Math.sin((angle * Math.PI) / 180) * 80;

        return (
          <div
            key={cfg.key}
            className={`data-shard ${statusClass}`}
            style={{
              '--x': `${x}px`,
              '--y': `${y}px`,
              '--z': `${z}px`,
              '--delay': `${i * 0.1}s`,
            } as React.CSSProperties}
          >
            <div className="shard-icon">{cfg.icon}</div>
            <div className="shard-label">{cfg.label}</div>
            <div className="shard-value">{value}</div>
          </div>
        );
      })}

      {part.specs && Object.entries(part.specs).slice(0, 3).map(([k, v], i) => {
        const angle = ((i + shardConfig.length) / (shardConfig.length + 3)) * 180 - 90;
        const radius = 380;
        const x = Math.cos((angle * Math.PI) / 180) * radius;
        const y = Math.sin((angle * Math.PI) / 180) * radius * 0.35;
        const z = Math.sin((angle * Math.PI) / 180) * 60;

        return (
          <div
            key={k}
            className={`data-shard shard-spec ${statusClass}`}
            style={{
              '--x': `${x}px`,
              '--y': `${y}px`,
              '--z': `${z}px`,
              '--delay': `${(i + shardConfig.length) * 0.1}s`,
            } as React.CSSProperties}
          >
            <div className="shard-label">{k}</div>
            <div className="shard-value">{v}</div>
          </div>
        );
      })}

      {part.conflictNote && (
        <div className="shard-conflict-banner">{part.conflictNote}</div>
      )}
    </div>
  );
}
