// Small tolerant HTML reader. Zero dependencies on purpose: the audit must run anywhere Node runs.
const attrs = (tag) => {
  const out = {};
  for (const m of tag.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  }
  return out;
};
const strip = (s) => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

export function parseHtml(html) {
  const noScript = html.replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  const tags = (name) => [...noScript.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => attrs(m[0].slice(name.length + 1, -1)));
  const meta = tags('meta');
  const links = tags('link');
  const byName = (n) => meta.find((m) => (m.name || '').toLowerCase() === n)?.content ?? null;
  const byProp = (p) => meta.find((m) => (m.property || '').toLowerCase() === p)?.content ?? null;
  const headings = (lvl) => [...noScript.matchAll(new RegExp(`<h${lvl}\\b[^>]*>([\\s\\S]*?)<\\/h${lvl}>`, 'gi'))].map((m) => strip(m[1])).filter(Boolean);
  const htmlTag = noScript.match(/<html\b[^>]*>/i)?.[0] ?? '';
  const ld = [...noScript.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => {
    try { return JSON.parse(m[1]); } catch { return { __invalid: true }; }
  });
  const images = tags('img');
  const anchors = [...noScript.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map((m) => ({ ...attrs(m[1]), text: strip(m[2]) }));
  return {
    title: strip(noScript.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? ''),
    description: byName('description'),
    robotsMeta: byName('robots'),
    viewport: byName('viewport'),
    canonical: links.find((l) => (l.rel || '').toLowerCase() === 'canonical')?.href ?? null,
    hreflang: links.filter((l) => (l.rel || '').toLowerCase() === 'alternate' && l.hreflang).map((l) => ({ lang: l.hreflang.toLowerCase(), href: l.href })),
    lang: attrs(htmlTag.replace(/^<html/i, '')).lang ?? null,
    dir: attrs(htmlTag.replace(/^<html/i, '')).dir ?? null,
    og: { title: byProp('og:title'), description: byProp('og:description'), image: byProp('og:image') },
    h1: headings(1), h2: headings(2),
    jsonLd: ld,
    images: { total: images.length, missingAlt: images.filter((i) => !(i.alt ?? '').trim()).length },
    anchors: { total: anchors.length, genericText: anchors.filter((a) => /^(click here|read more|more|here|learn more)$/i.test(a.text)).length },
    textLength: strip(noScript.replace(/<head[\s\S]*?<\/head>/i, '')).length
  };
}
