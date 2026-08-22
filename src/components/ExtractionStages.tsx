import type { ExtractionStage } from '../types';
import './ExtractionStages.css';

interface ExtractionStagesProps {
  stage: ExtractionStage;
}

const stages = [
  { key: 'lexical' as const, label: 'Lexical Parse', icon: '⟨⟩' },
  { key: 'predicted' as const, label: 'Predicted Spec', icon: '◈' },
  { key: 'crossref' as const, label: 'Cross-Ref Crawl', icon: '⟁' },
];

const stageOrder: ExtractionStage[] = ['idle', 'lexical', 'predicted', 'crossref', 'complete'];

function getStageIndex(stage: ExtractionStage): number {
  return stageOrder.indexOf(stage);
}

export function ExtractionStages({ stage }: ExtractionStagesProps) {
  const currentIdx = getStageIndex(stage);

  return (
    <div className="extraction-stages">
      {stages.map((s, i) => {
        const idx = getStageIndex(s.key);
        const isActive = stage === s.key;
        const isComplete = currentIdx > idx;
        const isPending = currentIdx < idx;

        return (
          <div key={s.key} className="es-stage-wrapper">
            {i > 0 && (
              <div className={`es-connector ${isComplete || isActive ? 'active' : ''}`} />
            )}
            <div
              className={`es-stage ${isActive ? 'active' : ''} ${isComplete ? 'complete' : ''} ${isPending ? 'pending' : ''}`}
            >
              <span className="es-icon">{s.icon}</span>
              <span className="es-label">{s.label}</span>
              {isActive && <div className="es-spinner" />}
            </div>
          </div>
        );
      })}
    </div>
  );
}
