import React, { useState } from 'react';
import { getReport, saveReport, deleteReport } from '../lib/storage.js';
import RangeBar, { direction } from '../components/RangeBar.jsx';
import Chat from '../components/Chat.jsx';

const LABEL = { below: 'Below range', above: 'Above range', within: 'Within range' };

export default function Report({ id }) {
  const [report, setReport] = useState(() => getReport(id));
  const [filter, setFilter] = useState('all');
  const [copied, setCopied] = useState(false);

  if (!report) return (
    <div className="page"><div className="card empty"><h2>Report not found</h2>
      <p className="muted">It may have been deleted, or it was saved in a different browser.</p>
      <a className="btn primary" href="#/">New analysis</a></div></div>
  );

  const { data } = report;
  const results = (data.results || []).map((r) => ({ ...r, dir: direction(r) }));
  const outside = results.filter((r) => r.flag === 'outside_range');
  const within = results.filter((r) => r.flag === 'within_range');
  const na = results.length - outside.length - within.length;
  const shown = results.filter((r) => filter === 'all' || (filter === 'outside' ? r.flag === 'outside_range' : r.flag === 'within_range'));

  function updateChat(chat) {
    const next = { ...report, chat };
    setReport(next); saveReport(next);
  }
  function copyQuestions() {
    const t = (data.questions_for_clinician || []).map((q, i) => `${i + 1}. ${q}`).join('\n');
    navigator.clipboard?.writeText(t).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); });
  }
  function remove() {
    if (confirm('Delete this report from this browser?')) { deleteReport(id); window.location.hash = '#/history'; }
  }

  return (
    <div className="page">
      <div className="pageHead row between wrap">
        <div>
          <a className="back" href="#/history">← History</a>
          <h1>{report.title}</h1>
          <p className="muted">{new Date(report.createdAt).toLocaleString()}</p>
        </div>
        <div className="row gap noprint">
          <button className="btn" onClick={() => window.print()}>Print</button>
          <button className="btn danger" onClick={remove}>Delete</button>
        </div>
      </div>

      <div className="stats">
        <div className="stat"><span>{results.length}</span>Values found</div>
        <div className={`stat ${outside.length ? 'warn' : ''}`}><span>{outside.length}</span>Outside range</div>
        <div className="stat good"><span>{within.length}</span>Within range</div>
        <div className="stat"><span>{na}</span>No range given</div>
      </div>

      <div className="card">
        <h2>Overview</h2>
        <p>{data.summary}</p>
        <p className="notice">{data.disclaimer}</p>
      </div>

      <div className="card">
        <div className="row between wrap">
          <h2>Results</h2>
          <div className="chips noprint">
            {[['all', `All (${results.length})`], ['outside', `Outside (${outside.length})`], ['within', `Within (${within.length})`]].map(([k, l]) => (
              <button key={k} className={`chip ${filter === k ? 'on' : ''}`} onClick={() => setFilter(k)}>{l}</button>
            ))}
          </div>
        </div>
        {results.length === 0 ? (
          <p className="muted">No structured values recognized. Use lines like “Test: value unit (reference: low-high)”.</p>
        ) : (
          <ul className="results">
            {shown.map((r, i) => (
              <li key={i} className={r.flag === 'outside_range' ? 'out' : ''}>
                <div className="rname"><strong>{r.test_name}</strong>
                  {r.dir && <span className={`pill ${r.dir === 'within' ? 'ok' : 'warn'}`}>{LABEL[r.dir]}</span>}</div>
                <div className="rval">{r.value} <small>{r.unit}</small></div>
                <RangeBar r={r} />
              </li>
            ))}
          </ul>
        )}
        <p className="fine">Flags only compare each value with the interval printed in your report. They are not a diagnosis.</p>
      </div>

      <div className="grid2">
        <div className="card">
          <div className="row between"><h2>Questions for your clinician</h2>
            <button className="btn ghost noprint" onClick={copyQuestions}>{copied ? 'Copied' : 'Copy'}</button></div>
          <ol className="qs">{(data.questions_for_clinician || []).map((q, i) => <li key={i}>{q}</li>)}</ol>
        </div>
        <div className="card noprint">
          <h2>Ask about this report</h2>
          <Chat report={report} onChange={updateChat} />
        </div>
      </div>

      <details className="card source">
        <summary>Original report text</summary>
        <pre>{report.text}</pre>
      </details>
    </div>
  );
}
