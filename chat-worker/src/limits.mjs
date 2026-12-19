// Question limits. Counting lives here so the tests can run it without Cloudflare.
export const LIMITS = { minute: 6, day: 30, everyone: 300 };
// wrangler.jsonc can override these.
export const limitsFrom = env => ({ minute: Number(env.PER_MINUTE) || LIMITS.minute, day: Number(env.PER_DAY) || LIMITS.day, everyone: Number(env.PER_DAY_TOTAL) || LIMITS.everyone });

// `times` are one visitor's question times today, `total` is everyone's count today.
export function decide(times, total, now, limits = LIMITS) {
  if (times.length >= limits.day || total >= limits.everyone) return 'day';
  if (times.filter(t => now - t < 60_000).length >= limits.minute) return 'minute';
  return 'ok';
}

// IPv6 users control a whole /64 block, so count the block and not the single address.
export function visitorBlock(ip) {
  if (!ip.includes(':')) return ip;
  const [head, tail] = ip.split('::');
  const left = head ? head.split(':') : [], right = tail ? tail.split(':') : [];
  const full = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
  return full.slice(0, 4).join(':');
}

export async function visitorKey(ip, salt) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}|${visitorBlock(ip)}`));
  return [...new Uint8Array(bytes)].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
}
