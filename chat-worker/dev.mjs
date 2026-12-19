// Runs the site and its chat on this computer, with a local Ollama model standing in
// for Cloudflare. Usage: node chat-worker/dev.mjs [model]   then open http://localhost:8787/portfolio/
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { handle } from './src/handler.mjs';
import { decide } from './src/limits.mjs';

const port = Number(process.env.PORT || 8787), model = process.argv[2] || 'qwen3.5:4b';
const root = path.resolve(import.meta.dirname, '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.mjs': 'text/javascript', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const asked = [];

async function run(messages) {
  const response = await fetch('http://127.0.0.1:11434/api/chat', { method: 'POST', body: JSON.stringify({ model, messages, stream: false, think: false, options: { num_ctx: 16384, num_predict: 350, temperature: 0.2 } }) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Ollama request failed');
  return data.message.content;
}
function take() {
  if (process.env.NO_LIMITS) return 'ok';
  const now = Date.now(), verdict = decide(asked, asked.length, now);
  if (verdict === 'ok') asked.push(now);
  return verdict;
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  if (url.pathname === '/ask') {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const request = new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
    const reply = await handle(request, { allowedOrigins: [`http://localhost:${port}`], run, take });
    res.writeHead(reply.status, Object.fromEntries(reply.headers));
    return res.end(await reply.text());
  }
  let file = path.join(root, decodeURIComponent(url.pathname.replace(/^\/portfolio/, '')));
  if (file !== root && !file.startsWith(root + path.sep)) return res.writeHead(403).end();
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) return res.writeHead(404).end('Not found');
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/portfolio/ with ${model}`));
