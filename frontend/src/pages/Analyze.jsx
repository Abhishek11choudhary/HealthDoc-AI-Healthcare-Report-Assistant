import React, { useRef, useState } from 'react';
import { analyzeText, extractPdf } from '../lib/api.js';
import { saveReport } from '../lib/storage.js';

const SAMPLE = `Patient: Demo Patient
Hemoglobin: 13.5 g/dL (reference: 12.0-16.0)
WBC: 7.2 x10^9/L (reference: 4.0-11.0)
Platelets: 410 x10^9/L (reference: 150-400)
Glucose: 112 mg/dL (reference: 70-99)
Creatinine: 0.8 mg/dL (reference: 0.6-1.2)
LDL Cholesterol: 98 mg/dL (reference: 0-100)
Vitamin D: 18 ng/mL (reference: 30-100)
This is synthetic sample data for software demonstration only.`;

export default function Analyze({ user }) {
  const [mode, setMode] = useState('paste');
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [ack, setAck] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [drag, setDrag] = useState(false);
  const input = useRef(null);

  async function handleFile(file) {
    if (!file) return;
    setError('');
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) { setError('Please choose a PDF file.'); return; }
    if (file.size > 10 * 1024 * 1024) { setError('PDF is larger than 10 MB.'); return; }
    setBusy('Reading PDF…');
    try {
      const { text: t, pages } = await extractPdf(file);
      setText(t); setFileName(`${file.name} · ${pages} page${pages === 1 ? '' : 's'}`);
    } catch (e) { setError(e.message); setFileName(''); setText(''); }
    setBusy('');
  }

  async function analyze() {
    setError(''); setBusy('Analyzing…');
    try {
      const data = await analyzeText(text);
      const id = crypto.randomUUID();
      saveReport({
        id, createdAt: new Date().toISOString(),
        title: fileName ? fileName.split(' · ')[0] : `Pasted report`,
        text, data, chat: [],
      });
      window.location.hash = `#/report/${id}`;
    } catch (e) { setError(e.message); setBusy(''); }
  }

  const ready = ack && text.trim().length >= 10 && !busy;

  return (
    <div className="page">
      <div className="pageHead">
        <p className="eyebrow">New analysis</p>
        <h1>Hello, {user.name.split(' ')[0]}. Let's read a report.</h1>
      </div>

      <div className="card">
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={mode === 'paste'} className={mode === 'paste' ? 'on' : ''} onClick={() => setMode('paste')}>Paste text</button>
          <button role="tab" aria-selected={mode === 'pdf'} className={mode === 'pdf' ? 'on' : ''} onClick={() => setMode('pdf')}>Upload PDF</button>
        </div>

        {mode === 'paste' ? (
          <>
            <textarea rows="11" value={text} onChange={(e) => { setText(e.target.value); setFileName(''); }}
              placeholder={'Hemoglobin: 13.5 g/dL (reference: 12.0-16.0)\nGlucose: 112 mg/dL (reference: 70-99)'} />
            <div className="row between">
              <button className="btn ghost" onClick={() => { setText(SAMPLE); setFileName(''); }}>Load sample report</button>
              <span className="muted">{text.length.toLocaleString()} characters</span>
            </div>
          </>
        ) : (
          <>
            <div className={`drop ${drag ? 'drag' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
              onClick={() => input.current?.click()} role="button" tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current?.click()}>
              <div className="dropIcon">⇪</div>
              <strong>{fileName || 'Drop a PDF here, or click to browse'}</strong>
              <span className="muted">Text-based PDFs up to 10 MB. Scanned images are not supported.</span>
              <input ref={input} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => handleFile(e.target.files[0])} />
            </div>
            {text && <details className="preview"><summary>Preview extracted text</summary><pre>{text.slice(0, 3000)}</pre></details>}
          </>
        )}

        <label className="check">
          <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
          <span>This report is synthetic or fully de-identified. I understand this is an educational tool and not medical advice.</span>
        </label>

        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary wide" disabled={!ready} onClick={analyze}>{busy || 'Analyze report'}</button>
      </div>
    </div>
  );
}
