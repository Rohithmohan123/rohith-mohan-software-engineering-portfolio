import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { auditHtml } from '../src/audit.js';
import { parseHtml } from '../src/parse.js';

const read = (f) => readFileSync(new URL(`../fixtures/${f}`, import.meta.url), 'utf8');
const get = (r, id) => r.checks.find((c) => c.id === id);

test('parser reads head tags, headings, images and JSON-LD', () => {
  const p = parseHtml(read('asides-before.html'));
  assert.equal(p.canonical, 'https://asides.in/');
  assert.equal(p.h1.length, 0);
  assert.equal(p.images.total, 65);
  assert.equal(p.images.missingAlt, 29);
  assert.equal(p.jsonLd[0]['@type'], 'Organization');
});

test('Gomakto baseline fails the checks found in the live audit', () => {
  const r = auditHtml(read('gomakto-before.html'), { robotsTxt: 'missing', sitemap: 'missing' });
  for (const id of ['description', 'h1', 'canonical', 'hreflang', 'open-graph', 'structured-data', 'robots-txt', 'sitemap']) assert.equal(get(r, id).status, 'fail', id);
  assert.equal(get(r, 'title').status, 'warn');
  assert.equal(get(r, 'image-alt').message.startsWith('43/50'), true);
  assert.ok(r.score < 40, `score ${r.score}`);
});

test('Asides baseline: strong head tags, missing H1 and alt text', () => {
  const r = auditHtml(read('asides-before.html'), { robotsTxt: 'present', sitemap: 'present' });
  assert.equal(get(r, 'title').status, 'pass');
  assert.equal(get(r, 'description').status, 'warn');
  assert.equal(get(r, 'h1').status, 'fail');
  assert.equal(get(r, 'image-alt').status, 'fail');
  assert.equal(get(r, 'structured-data').status, 'pass');
});

test('fixed Gomakto page scores far higher and has no failing on-page check', () => {
  const before = auditHtml(read('gomakto-before.html'), { robotsTxt: 'missing', sitemap: 'missing' });
  const after = auditHtml(read('gomakto-after.html'), { robotsTxt: 'present', sitemap: 'present' });
  assert.ok(after.score - before.score >= 50, `${before.score} -> ${after.score}`);
  assert.equal(after.checks.filter((c) => c.status === 'fail').length, 0);
});

test('noindex pages and invalid JSON-LD are caught', () => {
  const r = auditHtml('<html lang="en"><head><meta name="robots" content="noindex"><script type="application/ld+json">{bad</script></head><body></body></html>');
  assert.equal(get(r, 'indexable').status, 'fail');
  assert.equal(get(r, 'structured-data').status, 'fail');
});

test('English-only sites can opt out of the Arabic check', () => {
  const r = auditHtml(read('asides-before.html'), { expectArabic: false });
  assert.equal(get(r, 'hreflang').status, 'pass');
});
