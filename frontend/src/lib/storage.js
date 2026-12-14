// Browser-local persistence for the demo. Nothing here leaves the device.
// Wrapped in try/catch because storage can be blocked or full.
const USER = 'healthdoc.user';
const REPORTS = 'healthdoc.reports';

function read(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}

export const getUser = () => read(USER, null);
export const setUser = (u) => (u ? write(USER, u) : localStorage.removeItem(USER));

export const listReports = () => read(REPORTS, []);
export const getReport = (id) => listReports().find((r) => r.id === id) || null;

export function saveReport(report) {
  const all = listReports().filter((r) => r.id !== report.id);
  write(REPORTS, [report, ...all]);
}
export function deleteReport(id) {
  write(REPORTS, listReports().filter((r) => r.id !== id));
}
export function clearAll() {
  try { localStorage.removeItem(REPORTS); localStorage.removeItem(USER); } catch { /* ignore */ }
}
