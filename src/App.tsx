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
import { parseMpn } from './services/patternEngine';
import { runExtractionStages, resolveDistributors } from './services/partLookup';
import { getAutocompleteSuggestions } from './services/levenshtein';
import { inventoryHistory } from './data/mockParts';
import type { PartData, ViewMode, ExtractionStage, ChatMessage } from './types';
import './App.css';

const SAMPLE_IDS = [
  { mpn: 'SN74HC04N', label: 'TI Logic' },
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
  const [cadToast, setCadToast] = useState(false);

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

    addMessage('system', formatAnalysisMessage(result));
  }, [addMessage]);

  const handleSubmit = useCallback(() => {
    analyze(input);
  }, [input, analyze]);

  const handleCommand = useCallback((text: string) => {
    addMessage('user', text);
    const lower = text.toLowerCase();

    if (lower.startsWith('analyze ') || lower.startsWith('lookup ')) {
      const mpn = text.split(/\s+/).slice(1).join(' ');
      analyze(mpn);
      return;
    }

    if (lower.includes('ghost') || lower.includes('ocr')) {
      setView('ghost');
      addMessage('system', 'Switching to Ghost Overlay (OCR Mode)…');
      return;
    }

    if (lower.includes('similar') || lower.includes('matrix')) {
      setView('similarity');
      addMessage('system', 'Opening Similarity Matrix…');
      return;
    }

    if (lower.includes('compliance') || lower.includes('rohs')) {
      setView('compliance');
      addMessage('system', 'Opening Compliance Pulse…');
      return;
    }

    if (lower.includes('alternative') && part?.alternatives) {
      addMessage('system', `Alternatives: ${part.alternatives.join('; ')}`);
      return;
    }

    const mpnMatch = text.match(/[A-Z]{2,}\d?[A-Z0-9]+/i);
    if (mpnMatch) {
      analyze(mpnMatch[0]);
      return;
    }

    addMessage('system', 'Unknown command. Try: analyze <MPN>, ghost, similarity, compliance');
  }, [addMessage, analyze, part]);

  const handleFileDrop = useCallback((file: File) => {
    addMessage('system', `Received file: ${file.name} — running OCR extraction…`);
    setTimeout(() => {
      const detected = file.name.toLowerCase().includes('murata')
        ? 'GRM188R71H104KA93D'
        : 'SN74HC04N';
      addMessage('system', `OCR detected: ${detected}`);
      analyze(detected);
    }, 1500);
  }, [addMessage, analyze]);

  const handleCadDownload = () => {
    setCadToast(true);
    addMessage('system', 'CAD model download initiated (mock). STEP file would be delivered.');
    setTimeout(() => setCadToast(false), 3000);
  };

  return (
    <div className="aegis-app">
      <div className="grid-bg" />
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
              </div>
              <CapacitorVisual
                visible={showCapacitor}
                specs={part?.specs}
                onDownloadCad={handleCadDownload}
              />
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

            {part && (
              <div className="orbital-bottom">
                <DistributorPing distributors={distributors} />
              </div>
            )}
          </div>
        )}

        {view === 'ghost' && <GhostOverlay onSelectPart={analyze} />}
        {view === 'similarity' && (
          <SimilarityMatrix targetMpn={input || part?.mpn || ''} onSelect={analyze} />
        )}
        {view === 'compliance' && <CompliancePulse part={part} />}
      </main>

      <footer className="aegis-footer">
        <div className="footer-hints">
          Hover: <PartIdHover mpn="SN74HC04N" /> · <PartIdHover mpn="6ED1055-1CB00-0BA2" />
        </div>
      </footer>

      <CommandBar
        messages={messages}
        onCommand={handleCommand}
        suggestions={inventoryMpns}
      />

      {cadToast && (
        <div className="cad-toast">CAD download started — check downloads folder (mock)</div>
      )}
    </div>
  );
}

function guessStatus(mpn: string): 'active' | 'conflict' | 'eol' {
  const upper = mpn.toUpperCase();
  if (upper === 'NE555P' || upper.includes('EOL')) return 'eol';
  if (upper === 'LM358N') return 'conflict';
  return 'active';
}

function formatAnalysisMessage(part: PartData): string {
  let msg = `${part.mpn}: ${part.manufacturer} — ${part.description}. Package: ${part.package}. Lifecycle: ${part.lifecycle}. Lead time: ${part.leadTime}.`;
  if (part.alternatives?.length) {
    msg += ` AVX/Kemet alternative available: ${part.alternatives[0]}.`;
  }
  if (part.conflictNote) {
    msg += ` ⚠ ${part.conflictNote}`;
  }
  return msg;
}

export default App;
