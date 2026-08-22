import type { PartData } from '../types';
import './DataShards.css';

interface DataShardsProps {
  part: PartData | null;
  visible: boolean;
}

interface ShardDef {
  label: string;
  value: string;
  hint?: string;
}

function ShardCard({
  label,
  value,
  hint,
  statusClass,
  delay,
  side,
}: {
  label: string;
  value: string;
  hint?: string;
  statusClass: string;
  delay: number;
  side: 'left' | 'right';
}) {
  return (
    <article
      className={`data-shard ${statusClass} shard-${side}`}
      style={{ '--delay': `${delay}s` } as React.CSSProperties}
    >
      <div className="shard-rail" />
      <div className="shard-copy">
        <div className="shard-label">{label}</div>
        <div className="shard-value">{value}</div>
        {hint && <div className="shard-hint">{hint}</div>}
      </div>
    </article>
  );
}

export function DataShards({ part, visible }: DataShardsProps) {
  if (!part || !visible) return null;

  const statusClass = `shard-status-${part.status}`;
  const specEntries = part.specEntries?.length
    ? part.specEntries
    : Object.entries(part.specs ?? {}).map(([key, value]) => ({ key, value, group: 'electrical' as const }));

  const left: ShardDef[] = [
    { label: 'Manufacturer', value: part.manufacturer, hint: part.originBrand && part.originBrand !== part.manufacturer ? part.originBrand : part.countryOfOrigin },
    { label: 'Package', value: part.package, hint: [part.pinCount ? `${part.pinCount} pins` : null, part.mountType].filter(Boolean).join(' · ') },
    { label: 'Lead / MOQ', value: part.leadTime, hint: part.moq ? `MOQ ${part.moq}` : part.factoryLeadWeeks ? `Fab ${part.factoryLeadWeeks}w` : undefined },
  ];

  const right: ShardDef[] = [
    { label: 'Family', value: part.family, hint: part.category ?? part.series },
    { label: 'Lifecycle', value: part.lifecycle, hint: part.introYear ? `Intro ${part.introYear}` : undefined },
    { label: 'Class', value: part.category ?? part.componentType ?? 'Component', hint: part.operatingTemp },
  ];

  return (
    <div className="data-shards-layout" aria-label="Part intelligence shards">
      <div className="shards-column shards-left">
        {left.map((s, i) => (
          <ShardCard key={s.label} {...s} statusClass={statusClass} delay={i * 0.07} side="left" />
        ))}
      </div>

      <div className="shards-column shards-right">
        {right.map((s, i) => (
          <ShardCard key={s.label} {...s} statusClass={statusClass} delay={(i + 0.5) * 0.07} side="right" />
        ))}
      </div>

      {specEntries.length > 0 && (
        <div className="shards-spec-strip">
          {specEntries.slice(0, 6).map((entry, i) => (
            <div
              key={`${entry.key}-${i}`}
              className={`data-shard shard-spec ${statusClass}`}
              style={{ '--delay': `${0.28 + i * 0.05}s` } as React.CSSProperties}
            >
              <div className="shard-label">{entry.key}</div>
              <div className="shard-value">
                {entry.value}{'unit' in entry && entry.unit ? <span className="shard-unit"> {entry.unit}</span> : null}
              </div>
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
