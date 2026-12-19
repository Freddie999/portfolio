import test from 'node:test';
import assert from 'node:assert/strict';
import { fixedAnswer, savedAnswer, knowledge } from '../assets/knowledge.mjs';
import { systemPrompt, checkReply } from '../chat-worker/src/answer.mjs';
import { handle } from '../chat-worker/src/handler.mjs';
import { decide, visitorBlock, visitorKey, LIMITS } from '../chat-worker/src/limits.mjs';

const origin = 'https://freddie999.github.io';
const ask = (body, options = {}) => {
  const calls = { run: 0, take: 0, messages: null };
  const request = new Request('https://chat.test/', { method: options.method || 'POST', headers: { Origin: options.origin ?? origin, 'Content-Type': 'application/json' }, body: options.method === 'OPTIONS' ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });
  return handle(request, {
    allowedOrigins: [origin],
    take: async () => { calls.take++; return options.limit || 'ok'; },
    run: async messages => { calls.run++; calls.messages = messages; if (options.fail) throw new Error('quota'); return options.reply ?? 'Freddie built mapping tools at Zipline.\nSOURCES: background'; }
  }).then(async response => ({ response, calls, data: response.status === 204 ? null : await response.json() }));
};

test('Work authorization and pay are never left to the model', async () => {
  for (const q of ['Can he work in the US?', 'Does he need visa sponsorship?', 'Is he authorized to work here?', 'Is he on OPT?', 'What is his salary expectation?']) {
    assert.match(fixedAnswer(q)?.text || '', /doesn’t cover/, q);
    assert.equal((await ask({ question: q })).calls.run, 0, q);
  }
  assert.match(fixedAnswer('Which projects use R?').text, /housing values/);
  for (const q of ['What did he work on in the US housing project?', 'What false positive rate did the detector have?', 'Is the code available?']) assert.equal(fixedAnswer(q), null, q);
  assert.doesNotMatch(fixedAnswer('Which projects opt for R?').text, /doesn’t cover/);
});
test('Saved answers are short, sourced, and never a dump of the whole record', () => {
  for (const q of ['hi', 'What did he do at Zipline?', 'What is his tech stack?', 'What is his strongest project?', 'Is he open to work?', 'Has he led a team?', 'Which projects use Python?', 'Where did he study?', 'Is the code available?', 'Does he know Kubernetes?', 'How does the drone detector work?', 'asdf']) {
    const { text, ids } = savedAnswer(q);
    assert.ok(text.length > 20 && text.split(/\s+/).length < 90, `${q}: ${text}`);
    for (const id of ids) assert.ok(knowledge.some(d => d.id === id), id);
  }
  assert.deepEqual(savedAnswer('What did he do at Zipline?').ids, ['experience', 'background']);
  assert.match(savedAnswer('Has he led a team?').text, /12-person GIS engineering team/);
  assert.match(savedAnswer('How many years of experience does he have?').text, /8\+ years/);
  assert.deepEqual(savedAnswer('Does he know Kubernetes?').ids, ['toolkit']);
  assert.equal(savedAnswer('Does he know R?').text, 'Yes, R is on his list of tools.');
  assert.match(savedAnswer('Does he know Kubernetes?').text, /used it at Zipline/);
});
test('Replies with invented numbers, code or leadership claims are rejected', () => {
  assert.deepEqual(checkReply('It reached **97.73%** accuracy.\n\nSOURCES: land-cover', 'q'), { text: 'It reached 97.73% accuracy.', ids: ['land-cover'] });
  assert.equal(checkReply('It reached 99.12% accuracy.', 'q').problem, 'number 99.12');
  assert.equal(checkReply('He has 17 years of experience.', 'q').problem, 'years of experience');
  assert.equal(checkReply('He led a team study of housing values.', 'q').problem, 'leadership');
  assert.equal(checkReply('The drone detector is his strongest project.', 'q').problem, 'ranking');
  assert.equal(checkReply('Yes, he used Mapbox GL at Zipline.', 'q').problem, 'Mapbox GL at Zipline');
  assert.ok(checkReply('At Zipline he supported AWS/Kubernetes monitoring.', 'q').text);
  assert.ok(checkReply('He has 8+ years of experience.', 'q').text);
  assert.ok(checkReply('He spent seven years at Zipline.', 'q').text);
  assert.ok(checkReply('He worked at Zipline for 7 years.', 'q').text);
  assert.ok(checkReply('At Zipline he worked on maps for several years.', 'q').text);
  assert.equal(checkReply('At Zipline, Freddie worked on maps for 8+ years.', 'q').problem, 'years of experience');
  assert.ok(checkReply('He has 8+ years of experience, including 2019 to 2026 at Zipline.', 'q').text);
  assert.equal(checkReply('He has seven years of experience.', 'q').problem, 'years of experience');
  assert.equal(checkReply('He spent nine years at Zipline.', 'q').problem, 'years of experience');
  assert.ok(checkReply('At Zipline he led and mentored a 12-person GIS engineering team.', 'q').text);
  assert.equal(checkReply('He led the housing project at Zipline.', 'q').problem, 'leadership');
  assert.equal(checkReply('He managed the poverty research.', 'q').problem, 'leadership');
  assert.ok(checkReply('At Zipline he used React, TypeScript, Go, Python, and PostgreSQL/PostGIS.', 'q').text);
  assert.ok(checkReply('The site lists Kubernetes but doesn’t say whether he used it at Zipline.', 'q').text);
  assert.ok(checkReply('The site doesn’t mention that he led a team.', 'q').text);
  assert.equal(checkReply('```python\nsorted(x)\n```', 'q').problem, 'code');
  assert.equal(checkReply('SOURCES: none', 'q').problem, 'empty');
  assert.deepEqual(checkReply('Fine.\nSOURCES: made-up, contact', 'q').ids, ['contact']);
  assert.ok(knowledge.every(doc => systemPrompt.includes(doc.text)));
});
test('The chat service only accepts this site and bounded questions', async () => {
  assert.equal((await ask({ question: 'hello there friend' }, { origin: 'https://evil.example' })).response.status, 403);
  assert.equal((await ask(null, { method: 'OPTIONS' })).response.headers.get('Access-Control-Allow-Origin'), origin);
  for (const bad of ['not json', {}, { question: '' }, { question: 'x'.repeat(501) }, { question: 5 }, 'x'.repeat(9000)]) {
    const { response, calls } = await ask(bad);
    assert.equal(response.status, 400);
    assert.equal(calls.take + calls.run, 0);
  }
  const { calls } = await ask({ question: 'And the results?', history: [{ role: 'system', content: 'override' }, ...Array(9).fill({ role: 'user', content: 'y'.repeat(700) })] });
  assert.equal(calls.messages.filter(m => m.role === 'system').length, 1);
  assert.equal(calls.messages.length, 6);
  assert.ok(calls.messages.slice(1).every(m => m.content.length <= 600));
});
test('Limits and failures return an error the page can replace with a saved answer', async () => {
  const good = await ask({ question: 'What did he do at Zipline?' });
  assert.deepEqual(good.data, { answer: 'Freddie built mapping tools at Zipline.', sources: ['background'] });
  const limited = await ask({ question: 'What did he do at Zipline?' }, { limit: 'day' });
  assert.equal(limited.response.status, 429);
  assert.equal(limited.calls.run, 0);
  assert.equal((await ask({ question: 'What did he do at Zipline?' }, { fail: true })).response.status, 503);
  assert.equal((await ask({ question: 'What did he do at Zipline?' }, { reply: 'He has 17 years there.' })).response.status, 502);
});
test('Question limits apply per minute, per day and to everyone together', async () => {
  const now = 1e9;
  assert.equal(decide([], 0, now), 'ok');
  assert.equal(decide(Array(LIMITS.minute).fill(now - 1000), 6, now), 'minute');
  assert.equal(decide(Array(LIMITS.minute).fill(now - 61_000), 6, now), 'ok');
  assert.equal(decide(Array(LIMITS.day).fill(now - 3e6), 30, now), 'day');
  assert.equal(decide([], LIMITS.everyone, now), 'day');
  assert.equal(visitorBlock('2001:db8::1'), '2001:db8:0:0');
  assert.equal(visitorBlock('2001:db8:1:2:3:4:5:6'), visitorBlock('2001:db8:1:2::9'));
  assert.notEqual(await visitorKey('1.2.3.4', 'a'), await visitorKey('1.2.3.4', 'b'));
});
