import React from 'react';

// Shows where a value sits relative to the reference interval printed in the report.
export function direction(r) {
  if (r.reference_low == null || r.reference_high == null) return null;
  if (r.value < r.reference_low) return 'below';
  if (r.value > r.reference_high) return 'above';
  return 'within';
}

export default function RangeBar({ r }) {
  const { reference_low: low, reference_high: high, value } = r;
  if (low == null || high == null || high <= low) return <span className="muted">No reference interval in text</span>;
  const span = high - low;
  const min = low - span * 0.6;
  const max = high + span * 0.6;
  const pct = (n) => Math.min(100, Math.max(0, ((n - min) / (max - min)) * 100));
  const dir = direction(r);
  return (
    <div className="rangebar" role="img" aria-label={`Value ${value}, reference ${low} to ${high}, ${dir} range`}>
      <div className="track">
        <div className="zone" style={{ left: `${pct(low)}%`, width: `${pct(high) - pct(low)}%` }} />
        <div className={`marker ${dir === 'within' ? 'ok' : 'warn'}`} style={{ left: `${pct(value)}%` }} />
      </div>
      <div className="ends"><span>{low}</span><span>{high}</span></div>
    </div>
  );
}
