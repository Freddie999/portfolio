// One endpoint: POST { question, history } -> { answer, sources }.
import { fixedAnswer, retrieve } from '../../assets/knowledge.mjs';
import { systemPrompt, checkReply } from './answer.mjs';

const MAX_QUESTION = 500, MAX_HISTORY = 4, MAX_TURN = 600, MAX_BODY = 8000;

function readQuestion(body) {
  const question = typeof body?.question === 'string' ? body.question.trim() : '';
  if (!question || question.length > MAX_QUESTION) return null;
  const history = (Array.isArray(body.history) ? body.history : [])
    .filter(turn => ['user', 'assistant'].includes(turn?.role) && typeof turn.content === 'string')
    .slice(-MAX_HISTORY).map(turn => ({ role: turn.role, content: turn.content.slice(0, MAX_TURN) }));
  return { question, history };
}

// `run(messages)` calls the model and returns its text.
// `take(ip)` counts the question and returns 'ok', 'minute' or 'day'.
export async function handle(request, { allowedOrigins, run, take }) {
  const origin = request.headers.get('Origin');
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
  const reply = (status, data) => new Response(data === null ? null : JSON.stringify(data), { status, headers });
  if (!allowedOrigins.includes(origin)) return reply(403, { error: 'origin' });
  Object.assign(headers, { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' });
  if (request.method === 'OPTIONS') return reply(204, null);
  if (request.method !== 'POST') return reply(405, { error: 'method' });

  let input = null;
  try {
    const text = await request.text();
    if (text.length <= MAX_BODY) input = readQuestion(JSON.parse(text));
  } catch { /* handled as a bad request below */ }
  if (!input) return reply(400, { error: 'question' });

  const fixed = fixedAnswer(input.question);
  if (fixed) return reply(200, { answer: fixed.text, sources: fixed.ids });

  try {
    const limit = await take(request.headers.get('CF-Connecting-IP') || 'unknown');
    if (limit !== 'ok') return reply(429, { error: 'limit', per: limit });
    const raw = await run([{ role: 'system', content: systemPrompt }, ...input.history, { role: 'user', content: input.question }]);
    const checked = checkReply(raw, [input.question, ...input.history.filter(t => t.role === 'user').map(t => t.content)].join(' '));
    if (checked.problem) {
      console.warn(`Reply rejected: ${checked.problem}`); // never logs the question
      return reply(502, { error: 'unverified' });
    }
    // A score of 100 means the question names that project, so link it even if the model forgot to.
    const named = retrieve(input.question).filter(doc => doc.score === 100).slice(0, 2).map(doc => doc.id);
    return reply(200, { answer: checked.text, sources: checked.ids.length ? checked.ids : named });
  } catch (error) {
    console.warn(`Chat unavailable: ${error?.name || 'Error'}`);
    return reply(503, { error: 'unavailable' });
  }
}
