import { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';
import './CommandBar.css';

interface CommandBarProps {
  messages: ChatMessage[];
  onCommand: (text: string) => void;
  suggestions: string[];
}

export function CommandBar({ messages, onCommand, suggestions }: CommandBarProps) {
  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    onCommand(trimmed);
    setInput('');
    setShowSuggestions(false);
  };

  const filtered = suggestions.filter(
    (s) => input && s.toUpperCase().includes(input.toUpperCase()),
  );

  return (
    <div className="command-bar">
      <div className="cb-messages" ref={listRef}>
        {messages.length === 0 && (
          <div className="cb-hint">
            Try: <code>analyze 6ED1055-1CB00-0BA2</code> · <code>export</code> · <code>pcn</code>
          </div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`cb-message cb-${msg.role}`}>
            <span className="cb-role">{msg.role === 'user' ? '▸' : '◆'}</span>
            <span className="cb-text">{msg.text}</span>
          </div>
        ))}
      </div>

      <div className="cb-input-area">
        {showSuggestions && filtered.length > 0 && (
          <div className="cb-autocomplete">
            {filtered.slice(0, 5).map((s) => (
              <button
                key={s}
                className="cb-ac-item"
                onMouseDown={() => { setInput(s); setShowSuggestions(false); }}
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <div className="cb-input-row">
          <span className="cb-prompt">&gt;</span>
          <input
            className="cb-input"
            value={input}
            onChange={(e) => { setInput(e.target.value); setShowSuggestions(true); }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit();
              if (e.key === 'Escape') setShowSuggestions(false);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder="Command or Part ID…"
            spellCheck={false}
          />
          <button className="cb-send" onClick={handleSubmit}>Send</button>
        </div>
      </div>
    </div>
  );
}
