import { useState } from 'react';
import type { PartData } from '../types';
import { exportIntelligenceJson, fieldCoverage, summarizeDistributors } from '../services/enrichment';
import './IntelligenceDossier.css';

interface IntelligenceDossierProps {
  part: PartData;
  distributors?: PartData['distributors'];
  onCopy?: (label: string) => void;
}

export function IntelligenceDossier({ part, distributors, onCopy }: IntelligenceDossierProps) {
  const livePart = { ...part, distributors: distributors ?? part.distributors };
  const [copied, setCopied] = useState(false);
  const coverage = fieldCoverage(part);
  const latestPcn = part.pcnHistory?.[0];

  const handleExport = async () => {
    const json = exportIntelligenceJson(part);
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      onCopy?.('Intelligence pack copied to clipboard');
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${part.mpn}-aegis-intelligence.json`;
      a.click();
      URL.revokeObjectURL(url);
      onCopy?.('Intelligence pack downloaded');
    }
  };

  return (
    <section className="intel-dossier" aria-label="Intelligence dossier">
      <div className="intel-card intel-risk">
        <header>
          <span className="intel-kicker">Supply risk</span>
          <span className={`intel-pill risk-${part.riskLabel?.toLowerCase()}`}>{part.riskLabel}</span>
        </header>
        <div className="intel-risk-meter">
          <div className="intel-risk-fill" style={{ width: `${part.riskScore ?? 20}%` }} />
        </div>
        <p className="intel-lead">
          Score {part.riskScore ?? '–'} · Lead {part.leadTime}
          {part.factoryLeadWeeks ? ` · Fab ${part.factoryLeadWeeks}w` : ''}
        </p>
        <p className="intel-sub">{summarizeDistributors(livePart.distributors)}</p>
      </div>

      <div className="intel-card">
        <header>
          <span className="intel-kicker">Change / PCN</span>
          <span className="intel-count">{part.pcnHistory?.length ?? 0}</span>
        </header>
        {latestPcn ? (
          <>
            <p className="intel-lead">{latestPcn.id}</p>
            <p className="intel-sub">{latestPcn.date} · {latestPcn.type}</p>
            <p className="intel-body">{latestPcn.summary}</p>
          </>
        ) : (
          <p className="intel-body muted">No PCN on file</p>
        )}
      </div>

      <div className="intel-card">
        <header>
          <span className="intel-kicker">Second sources</span>
          <span className="intel-count">{part.secondSources?.length ?? 0}</span>
        </header>
        <ul className="intel-list">
          {(part.secondSources ?? []).slice(0, 2).map((s) => (
            <li key={s.mpn}>
              <strong>{s.mpn}</strong>
              <span>{s.manufacturer} · {s.fit}</span>
            </li>
          ))}
          {!part.secondSources?.length && <li className="muted">No qualified alternates</li>}
        </ul>
      </div>

      <div className="intel-card intel-docs">
        <header>
          <span className="intel-kicker">Extracted fields</span>
          <span className="intel-count">{coverage.length}</span>
        </header>
        {part.datasheet && (
          <p className="intel-lead">{part.datasheet.pages}p · rev {part.datasheet.revision}</p>
        )}
        <p className="intel-sub">
          {part.cad?.step ? 'STEP' : '—'} · {part.cad?.footprint ? 'Footprint' : '—'} · {part.cad?.symbol ? 'Symbol' : '—'}
        </p>
        <div className="intel-actions">
          <button type="button" className="intel-btn" onClick={handleExport}>
            {copied ? 'Copied' : 'Export JSON'}
          </button>
        </div>
      </div>
    </section>
  );
}
