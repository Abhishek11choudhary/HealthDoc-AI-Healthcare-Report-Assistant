// Java Spring Boot API (orchestration) and Python AI service (PDF extraction, chat).
const JAVA = import.meta.env.VITE_API_URL || 'http://localhost:8080';
const AI = import.meta.env.VITE_AI_URL || 'http://localhost:8001';

async function parse(res, fallback) {
  if (res.ok) return res.json();
  let detail = '';
  try { const b = await res.json(); detail = typeof b.detail === 'string' ? b.detail : ''; } catch { /* ignore */ }
  throw new Error(detail || `${fallback} (HTTP ${res.status})`);
}

function network(e, what) {
  if (e instanceof TypeError) throw new Error(`Could not reach the ${what}. Check that it is running.`);
  throw e;
}

export async function analyzeText(text) {
  try {
    const res = await fetch(`${JAVA}/api/reports/analyze`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }),
    });
    return await parse(res, 'Analysis failed');
  } catch (e) { return network(e, 'Java backend (port 8080)'); }
}

export async function extractPdf(file) {
  const form = new FormData();
  form.append('file', file);
  try {
    return await parse(await fetch(`${AI}/extract`, { method: 'POST', body: form }), 'PDF extraction failed');
  } catch (e) { return network(e, 'AI service (port 8001)'); }
}

export async function askQuestion(question, context) {
  try {
    const res = await fetch(`${AI}/chat`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, context: context.slice(0, 20000) }),
    });
    return await parse(res, 'Chat failed');
  } catch (e) { return network(e, 'AI service (port 8001)'); }
}
