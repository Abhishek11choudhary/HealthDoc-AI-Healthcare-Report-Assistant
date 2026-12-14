import React, { useEffect, useRef, useState } from 'react';
import { askQuestion } from '../lib/api.js';

const SUGGESTIONS = [
  'What does a reference interval mean?',
  'Which results are outside the printed range?',
  'What should I ask my doctor?',
];

export default function Chat({ report, onChange }) {
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  const messages = report.chat || [];

  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [messages.length, busy]);

  async function send(text) {
    const question = (text ?? q).trim();
    if (question.length < 2 || busy) return;
    setQ(''); setBusy(true);
    let next = [...messages, { role: 'user', text: question }];
    onChange(next);
    try {
      const res = await askQuestion(question, report.text);
      next = [...next, { role: 'ai', text: res.answer || 'No answer returned.' }];
    } catch (e) {
      next = [...next, { role: 'ai', text: e.message, error: true }];
    }
    onChange(next); setBusy(false);
  }

  return (
    <div className="chat">
      <div className="chatlog" aria-live="polite">
        {messages.length === 0 && (
          <div className="chatEmpty">
            <p>Ask about wording or values printed in this report.</p>
            <div className="chips">
              {SUGGESTIONS.map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role} ${m.error ? 'err' : ''}`}>{m.text}</div>
        ))}
        {busy && <div className="bubble ai typing">Thinking…</div>}
        <div ref={end} />
      </div>
      <form className="askrow" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about this report…" maxLength={2000} />
        <button className="btn primary" disabled={busy || q.trim().length < 2}>Ask</button>
      </form>
    </div>
  );
}
