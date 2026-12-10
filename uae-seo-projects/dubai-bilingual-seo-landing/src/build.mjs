import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { render, sitemap, robots } from './render.mjs';

const site = JSON.parse(readFileSync(new URL('../content/site.json', import.meta.url), 'utf8'));
rmSync('dist', { recursive: true, force: true });
for (const lang of ['en', 'ar']) {
  mkdirSync(`dist/${lang}`, { recursive: true });
  writeFileSync(`dist/${lang}/index.html`, render(site, lang));
}
// Root page: tiny redirect-free landing that points to x-default (English) and keeps both language links crawlable.
writeFileSync('dist/index.html', render(site, 'en', { root: true }));
writeFileSync('dist/sitemap.xml', sitemap(site));
writeFileSync('dist/robots.txt', robots(site));
copyFileSync(new URL('../public/og.png', import.meta.url), 'dist/og.png');
console.log('Built dist/: index.html, en/, ar/, sitemap.xml, robots.txt');
