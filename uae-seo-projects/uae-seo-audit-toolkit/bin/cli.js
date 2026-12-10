#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { auditHtml, auditUrl } from '../src/audit.js';
import { toHtml, toMarkdown } from '../src/report.js';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const url = args.find((a, i) => /^https?:\/\//.test(a) && !args[i - 1]?.startsWith('--'));
const file = opt('file');
if (!url && !file) { console.error('Usage: uae-seo-audit <https://site> | --file page.html [--robots present|missing] [--sitemap present|missing] [--no-arabic] [--out basename]'); process.exit(2); }
const common = { expectArabic: args.includes('--no-arabic') ? false : undefined };
const r = url ? await auditUrl(url, common) : auditHtml(readFileSync(file, 'utf8'), { url: opt('url') ?? file, robotsTxt: opt('robots'), sitemap: opt('sitemap'), date: opt('date'), ...common });
const out = opt('out');
if (out) { writeFileSync(`${out}.html`, toHtml(r)); writeFileSync(`${out}.md`, toMarkdown(r)); writeFileSync(`${out}.json`, JSON.stringify({ url: r.url, date: r.date, score: r.score, grade: r.grade, checks: r.checks }, null, 2)); }
console.log(`${r.url}  score ${r.score}/100 (${r.grade})`);
for (const c of r.checks.filter((x) => x.status !== 'pass')) console.log(`  ${c.status.toUpperCase().padEnd(4)} ${c.id}: ${c.message}`);
