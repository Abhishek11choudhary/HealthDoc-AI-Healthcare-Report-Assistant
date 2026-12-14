import React, { useState } from 'react';
import { listReports, deleteReport } from '../lib/storage.js';

export default function History() {
  const [reports, setReports] = useState(listReports);
  return (
    <div className="page">
      <div className="pageHead row between wrap">
        <div><p className="eyebrow">History</p><h1>Your reports</h1></div>
        <a className="btn primary" href="#/">New analysis</a>
      </div>
      {reports.length === 0 ? (
        <div className="card empty"><h2>No reports yet</h2><p className="muted">Analyzed reports are saved in this browser only.</p></div>
      ) : (
        <ul className="hist">
          {reports.map((r) => {
            const res = r.data?.results || [];
            const out = res.filter((x) => x.flag === 'outside_range').length;
            return (
              <li key={r.id} className="card">
                <a href={`#/report/${r.id}`} className="histMain">
                  <strong>{r.title}</strong>
                  <span className="muted">{new Date(r.createdAt).toLocaleString()}</span>
                  <span className="row gap"><span className="pill">{res.length} values</span>
                    {out > 0 && <span className="pill warn">{out} outside range</span>}</span>
                </a>
                <button className="btn ghost" aria-label={`Delete ${r.title}`}
                  onClick={() => { if (confirm('Delete this report?')) { deleteReport(r.id); setReports(listReports()); } }}>Delete</button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
