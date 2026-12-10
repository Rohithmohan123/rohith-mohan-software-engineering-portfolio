import { parseHtml } from './parse.js';
import { runChecks, score, grade } from './checks.js';

export function auditHtml(html, { url = 'local', robotsTxt, sitemap, expectArabic, date } = {}) {
  const page = parseHtml(html);
  const checks = runChecks(page, { robotsTxt, sitemap, expectArabic });
  const s = score(checks);
  return { url, date: date ?? new Date().toISOString().slice(0, 10), score: s, grade: grade(s), checks, page };
}

async function head(url) {
  try { const r = await fetch(url, { redirect: 'follow' }); const ct = r.headers.get('content-type') ?? ''; return r.ok && !/text\/html/i.test(ct) ? 'present' : 'missing'; } catch { return 'unknown'; }
}

export async function auditUrl(url, opts = {}) {
  const res = await fetch(url, { redirect: 'follow', headers: { 'user-agent': 'uae-seo-audit-toolkit/1.0' } });
  const html = await res.text();
  const origin = new URL(res.url).origin;
  const [robotsTxt, sitemap] = await Promise.all([head(`${origin}/robots.txt`), head(`${origin}/sitemap.xml`)]);
  return auditHtml(html, { url: res.url, robotsTxt, sitemap, ...opts });
}
