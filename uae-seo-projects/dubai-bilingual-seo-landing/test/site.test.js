import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const read = (p) => readFileSync(new URL(`../dist/${p}`, import.meta.url), 'utf8');
before(() => execFileSync('node', ['src/build.mjs'], { cwd: new URL('..', import.meta.url) }));
const pick = (html, re) => html.match(re)?.[1];

for (const lang of ['en', 'ar']) {
  test(`${lang}: on-page basics`, () => {
    const h = read(`${lang}/index.html`);
    const title = pick(h, /<title>([^<]*)<\/title>/);
    const desc = pick(h, /name="description" content="([^"]*)"/);
    assert.ok(title.length >= 30 && title.length <= 70, `title ${title.length}`);
    assert.ok(desc.length >= 70 && desc.length <= 165, `description ${desc.length}`);
    assert.equal((h.match(/<h1>/g) ?? []).length, 1);
    assert.match(h, new RegExp(`<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">`));
    assert.equal(pick(h, /rel="canonical" href="([^"]*)"/).endsWith(`/${lang}/`), true);
    assert.match(h, /name="viewport"/);
  });

  test(`${lang}: JSON-LD parses and has agency, trips and FAQ`, () => {
    const h = read(`${lang}/index.html`);
    const ld = JSON.parse(pick(h, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/));
    const types = ld['@graph'].map((n) => n['@type']);
    assert.ok(types.includes('TravelAgency') && types.includes('FAQPage') && types.filter((t) => t === 'TouristTrip').length === 3);
    assert.equal(ld['@graph'][0].address.addressCountry, 'AE');
  });

  test(`${lang}: every graphic has an accessible name`, () => {
    const h = read(`${lang}/index.html`);
    const svgs = h.match(/<svg[^>]*>/g) ?? [];
    assert.ok(svgs.length >= 3);
    for (const s of svgs) assert.match(s, /aria-label="[^"]+"/);
  });
}

test('hreflang is reciprocal and identical on both languages', () => {
  const alt = (h) => [...h.matchAll(/rel="alternate" hreflang="([^"]*)" href="([^"]*)"/g)].map((m) => `${m[1]}=${m[2]}`).sort().join('|');
  assert.equal(alt(read('en/index.html')), alt(read('ar/index.html')));
  assert.match(alt(read('en/index.html')), /ar=.*\/ar\//);
});

test('Arabic page really is Arabic (not a copy of English)', () => {
  const ar = read('ar/index.html');
  assert.match(pick(ar, /<h1>([^<]*)<\/h1>/), /[؀-ۿ]/);
  assert.notEqual(pick(ar, /<title>([^<]*)<\/title>/), pick(read('en/index.html'), /<title>([^<]*)<\/title>/));
});

test('sitemap, robots and OG image exist and agree', () => {
  assert.match(read('sitemap.xml'), /<loc>[^<]*\/en\/<\/loc>[\s\S]*<loc>[^<]*\/ar\/<\/loc>/);
  assert.match(read('robots.txt'), /Sitemap: .*sitemap\.xml/);
  assert.ok(existsSync(new URL('../dist/og.png', import.meta.url)));
});
