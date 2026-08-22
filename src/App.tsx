import { useState, useCallback, useMemo, useEffect } from 'react';
import { Iris } from './components/Iris';
import { DataShards } from './components/DataShards';
import { GhostOverlay } from './components/GhostOverlay';
import { SimilarityMatrix } from './components/SimilarityMatrix';
import { CompliancePulse } from './components/CompliancePulse';
import { CommandBar } from './components/CommandBar';
import { ExtractionStages } from './components/ExtractionStages';
import { DistributorPing } from './components/DistributorPing';
import { CapacitorVisual } from './components/CapacitorVisual';
import { PartIdHover } from './components/PartIdHover';
import { IntelligenceDossier } from './components/IntelligenceDossier';
import { parseMpn } from './services/patternEngine';
import { runExtractionStages, resolveDistributors } from './services/partLookup';
import { getAutocompleteSuggestions } from './services/levenshtein';
import { formatIntelligenceBrief, exportIntelligenceJson } from './services/enrichment';
import { inventoryHistory } from './data/mockParts';
import type { PartData, ViewMode, ExtractionStage, ChatMessage } from './types';
import './App.css';

const SAMPLE_IDS = [
  { mpn: 'SN74HC04N', label: 'TI Logic' },
  { mpn: '6ED1055-1CB00-0BA2', label: 'Infineon' },
  { mpn: 'GRM188R71H104KA93D', label: 'Murata MLCC' },
  { mpn: 'LM358N', label: 'Conflict' },
  { mpn: 'NE555P', label: 'EOL' },
];

function App() {
  const [input, setInput] = useState('');
  const [part, setPart] = useState<PartData | null>(null);
  const [view, setView] = useState<ViewMode>('orbital');
  const [stage, setStage] = useState<ExtractionStage>('idle');
  const [spinning, setSpinning] = useState(false);
  const [shardsVisible, setShardsVisible] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [distributors, setDistributors] = useState(part?.distributors ?? []);
  const [showCapacitor, setShowCapacitor] = useState(false);
  const [cadToast, setCadToast] = useState<string | null>(null);

  const segments = useMemo(() => parseMpn(input), [input]);
  const status = part?.status ?? (input ? guessStatus(input) : 'active');

  const inventoryMpns = useMemo(
    () => inventoryHistory.map((i) => i.mpn),
    [],
  );

  const suggestions = useMemo(
    () => getAutocompleteSuggestions(input, inventoryMpns),
    [input, inventoryMpns],
  );

  useEffect(() => {
    if (part) {
      setDistributors(part.distributors);
      resolveDistributors(part.distributors, setDistributors);
    }
  }, [part?.mpn]);

  const addMessage = useCallback((role: 'user' | 'system', text: string) => {
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, role, text, timestamp: Date.now() },
    ]);
  }, []);

  const toast = (text: string) => {
    setCadToast(text);
    window.setTimeout(() => setCadToast(null), 2800);
  };

  const analyze = useCallback(async (mpn: string) => {
    const trimmed = mpn.trim();
    if (!trimmed) return;

    setInput(trimmed);
    setSpinning(true);
    setShardsVisible(false);
    setShowCapacitor(false);
    setStage('idle');
    setView('orbital');

    const result = await runExtractionStages(trimmed, setStage);
    setPart(result);
    setSpinning(false);
    setShardsVisible(true);

    if (result.componentType === 'capacitor') {
      setShowCapacitor(true);
    }

    addMessage('system', formatIntelligenceBrief(result));
  }, [addMessage]);

  const handleSubmit = useCallback(() => {
    analyze(input);
  }, [input, analyze]);

  const handleCommand = useCallback((text: string) => {
    addMessage('user', text);
    const lower = text.toLowerCase();

    if (lower.startsWith('analyze ') || lower.startsWith('lookup ')) {
      analyze(text.split(/\s+/).slice(1).join(' '));
      return;
    }

    if (lower.includes('ghost') || lower.includes('ocr')) {
      setView('ghost');
      addMessage('system', 'Ghost Overlay — OCR mode.');
      return;
    }

    if (lower.includes('similar') || lower.includes('matrix')) {
      setView('similarity');
      addMessage('system', 'Similarity Matrix — Levenshtein proximity.');
      return;
    }

    if (lower.includes('compliance') || lower.includes('rohs')) {
      setView('compliance');
      addMessage('system', 'Compliance Pulse.');
      return;
    }

    if ((lower.includes('export') || lower.includes('json')) && part) {
      void navigator.clipboard.writeText(exportIntelligenceJson(part));
      addMessage('system', `Exported ${part.mpn} intelligence pack (${part.mpn}).`);
      toast('Intelligence JSON copied');
      return;
    }

    if (lower.includes('pcn') && part) {
      const latest = part.pcnHistory?.[0];
      addMessage('system', latest
        ? `${latest.id} (${latest.date}): ${latest.summary}`
        : 'No PCN on file for this MPN.');
      return;
    }

    if (lower.includes('datasheet') && part) {
      addMessage('system', part.datasheet
        ? `${part.datasheet.title} rev ${part.datasheet.revision} · ${part.datasheet.pages} pages`
        : 'Datasheet metadata not yet resolved.');
      return;
    }

    if (lower.includes('alternative') && part) {
      const alts = part.secondSources?.map((s) => `${s.mpn} (${s.fit})`) ?? part.alternatives;
      addMessage('system', alts?.length ? `Alternates: ${alts.join('; ')}` : 'No qualified alternates.');
      return;
    }

    const mpnMatch = text.match(/[A-Z0-9]{2,}[A-Z0-9-]+/i);
    if (mpnMatch) {
      analyze(mpnMatch[0]);
      return;
    }

    addMessage('system', 'Commands: analyze <MPN> · export · pcn · datasheet · ghost · similarity · compliance');
  }, [addMessage, analyze, part]);

  const handleFileDrop = useCallback((file: File) => {
    addMessage('system', `Ingesting ${file.name} — OCR extraction…`);
    setTimeout(() => {
      const name = file.name.toLowerCase();
      const detected = name.includes('6ed') || name.includes('infineon')
        ? '6ED1055-1CB00-0BA2'
        : name.includes('murata')
          ? 'GRM188R71H104KA93D'
          : 'SN74HC04N';
      addMessage('system', `OCR lock: ${detected}`);
      analyze(detected);
    }, 1200);
  }, [addMessage, analyze]);

  const handleCadDownload = () => {
    toast('CAD bundle staged (STEP + footprint mock)');
    addMessage('system', 'CAD: STEP / footprint / symbol bundle queued (mock).');
  };

  return (
    <div className={`aegis-app status-${status}`}>
      <div className="grid-bg" />
      <div className="vignette" />
      <header className="aegis-header">
        <div className="header-brand">
          <div className="brand-icon" />
          <div>
            <h1>AEGIS-ID</h1>
            <span className="brand-sub">Contextual Intelligence Layer</span>
          </div>
        </div>

        <nav className="header-nav">
          {([
            ['orbital', 'Orbital'],
            ['ghost', 'Ghost OCR'],
            ['similarity', 'Similarity'],
            ['compliance', 'Compliance'],
          ] as const).map(([mode, label]) => (
            <button
              key={mode}
              className={`nav-btn ${view === mode ? 'active' : ''}`}
              onClick={() => setView(mode)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="header-samples">
          {SAMPLE_IDS.map((s) => (
            <button
              key={s.mpn}
              className={`sample-chip sample-${guessStatus(s.mpn)}`}
              onClick={() => analyze(s.mpn)}
              title={s.label}
            >
              {s.mpn}
            </button>
          ))}
        </div>
      </header>

      <ExtractionStages stage={stage} />

      <main className="aegis-main">
        <div className={`view-layer ${view === 'orbital' ? 'is-active' : ''}`}>
          {view === 'orbital' && (
            <div className="orbital-view">
              <div className="orbital-scene">
                <DataShards part={part} visible={shardsVisible} />
                <div className="orbital-iris-zone">
                  <Iris
                    value={input}
                    segments={segments}
                    status={status}
                    spinning={spinning}
                    onChange={setInput}
                    onSubmit={handleSubmit}
                    onFileDrop={handleFileDrop}
                  />
                  <CapacitorVisual
                    visible={showCapacitor}
                    specs={part?.specs}
                    onDownloadCad={handleCadDownload}
                  />
                </div>
              </div>

              {suggestions.length > 0 && input && !part && (
                <div className="autocomplete-panel">
                  <span className="ac-label">Inventory History</span>
                  {suggestions.map((s) => (
                    <button key={s} className="ac-item" onClick={() => { setInput(s); analyze(s); }}>
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {part && shardsVisible && (
                <div className="orbital-bottom">
                  <IntelligenceDossier
                    part={{ ...part, distributors }}
                    distributors={distributors}
                    onCopy={toast}
                  />
                  <DistributorPing distributors={distributors} />
                </div>
              )}
            </div>
          )}
        </div>

        {view === 'ghost' && (
          <div className="view-layer is-active">
            <GhostOverlay onSelectPart={analyze} />
          </div>
        )}
        {view === 'similarity' && (
          <div className="view-layer is-active">
            <SimilarityMatrix targetMpn={input || part?.mpn || ''} onSelect={analyze} />
          </div>
        )}
        {view === 'compliance' && (
          <div className="view-layer is-active">
            <CompliancePulse part={part} />
          </div>
        )}
      </main>

      <footer className="aegis-footer">
        <div className="footer-hints">
          HUD: <PartIdHover mpn="SN74HC04N" /> · <PartIdHover mpn="6ED1055-1CB00-0BA2" />
          {part && <span className="footer-cov"> · {part.mpn} · {part.riskLabel} risk</span>}
        </div>
      </footer>

      <CommandBar
        messages={messages}
        onCommand={handleCommand}
        suggestions={inventoryMpns}
      />

      {cadToast && <div className="cad-toast">{cadToast}</div>}
    </div>
  );
}

function guessStatus(mpn: string): 'active' | 'conflict' | 'eol' {
  const upper = mpn.toUpperCase();
  if (upper === 'NE555P' || upper.includes('EOL')) return 'eol';
  if (upper === 'LM358N') return 'conflict';
  return 'active';
}

export default App;
