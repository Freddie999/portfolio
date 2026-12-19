import { DurableObject } from 'cloudflare:workers';
import { handle } from './handler.mjs';
import { decide, limitsFrom, visitorKey } from './limits.mjs';

// Counts questions per visitor. It keeps a salted hash, never the address or the
// question, and wipes itself at 00:00 UTC, when Cloudflare's free allowance resets.
export class Limits extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS asks (visitor TEXT, at INTEGER); CREATE TABLE IF NOT EXISTS salt (value TEXT)');
  }
  async take(ip) {
    const sql = this.ctx.storage.sql, now = Date.now();
    let salt = sql.exec('SELECT value FROM salt').toArray()[0]?.value;
    if (!salt) {
      salt = crypto.randomUUID();
      sql.exec('INSERT INTO salt VALUES (?)', salt);
      await this.ctx.storage.setAlarm(new Date(now).setUTCHours(24, 0, 0, 0));
    }
    const visitor = await visitorKey(ip, salt);
    const times = sql.exec('SELECT at FROM asks WHERE visitor = ?', visitor).toArray().map(row => row.at);
    const total = sql.exec('SELECT COUNT(*) AS n FROM asks').one().n;
    const verdict = decide(times, total, now, limitsFrom(this.env));
    if (verdict === 'ok') sql.exec('INSERT INTO asks VALUES (?, ?)', visitor, now);
    return verdict;
  }
  async alarm() {
    this.ctx.storage.sql.exec('DELETE FROM asks; DELETE FROM salt');
  }
}

export default {
  fetch(request, env) {
    return handle(request, {
      allowedOrigins: env.ALLOWED_ORIGINS.split(','),
      take: ip => env.LIMITS.get(env.LIMITS.idFromName('all')).take(ip),
      run: async messages => {
        const result = await env.AI.run(env.MODEL, { messages, max_completion_tokens: 350, temperature: 0.2, chat_template_kwargs: { enable_thinking: false } });
        return result.choices?.[0]?.message?.content ?? result.response;
      }
    });
  }
};
