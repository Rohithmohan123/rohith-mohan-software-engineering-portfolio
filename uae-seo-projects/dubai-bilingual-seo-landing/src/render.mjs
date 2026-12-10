const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const url = (site, lang, root) => (root ? `${site.origin}/` : `${site.origin}/${lang}/`);

export function jsonLd(site, lang) {
  const t = site[lang];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'TravelAgency', '@id': `${site.origin}/#agency`, name: site.brand, url: `${site.origin}/`, telephone: site.phone, areaServed: ['Dubai', 'Abu Dhabi', 'Sharjah'], availableLanguage: ['English', 'Arabic'],
        address: { '@type': 'PostalAddress', addressLocality: site.address.locality, addressRegion: site.address.region, addressCountry: site.address.country } },
      ...site.tours.map((x) => ({ '@type': 'TouristTrip', name: x[lang].name, description: x[lang].text, touristType: 'Leisure', provider: { '@id': `${site.origin}/#agency` },
        offers: { '@type': 'Offer', price: x.price, priceCurrency: 'AED', availability: 'https://schema.org/InStock', url: `${site.origin}/${lang}/#${x.id}` } })),
      { '@type': 'FAQPage', mainEntity: site.faq.map((f) => ({ '@type': 'Question', name: f[lang].q, acceptedAnswer: { '@type': 'Answer', text: f[lang].a } })) }
    ]
  };
}

// Inline SVG keeps the page free of image requests. role="img" + aria-label gives each graphic text for search and screen readers.
const art = (label, hue) => `<svg role="img" aria-label="${esc(label)}" viewBox="0 0 320 160" width="320" height="160"><rect width="320" height="160" fill="hsl(${hue} 70% 88%)"/><circle cx="250" cy="42" r="22" fill="hsl(${hue} 80% 55%)"/><path d="M0 120 Q80 70 160 115 T320 100 V160 H0Z" fill="hsl(${hue} 55% 60%)"/></svg>`;

export function render(site, lang, { root = false } = {}) {
  const t = site[lang];
  const self = url(site, lang, root);
  const alternates = [['en', `${site.origin}/en/`], ['ar', `${site.origin}/ar/`], ['x-default', `${site.origin}/en/`]];
  const other = lang === 'en' ? 'ar' : 'en';
  const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(lang === 'en' ? 'Hello, I would like to book a tour.' : 'مرحباً، أرغب بحجز رحلة.')}`;
  const cards = site.tours.map((x, i) => `<article id="${x.id}"><div>${art(`${t.alt} ${x[lang].name}`, 25 + i * 70)}</div><h3>${esc(x[lang].name)}</h3><p>${esc(x[lang].text)}</p><p><strong>${t.from} ${x.price}</strong> · ${x.hours} ${t.hours}</p><a class="btn" href="${wa}">${t.cta}</a></article>`).join('\n');
  const faq = site.faq.map((f) => `<details><summary>${esc(f[lang].q)}</summary><p>${esc(f[lang].a)}</p></details>`).join('\n');
  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${self}">
${alternates.map(([l, h]) => `<link rel="alternate" hreflang="${l}" href="${h}">`).join('\n')}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:image" content="${site.origin}/og.png">
<meta property="og:locale" content="${lang === 'ar' ? 'ar_AE' : 'en_AE'}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(jsonLd(site, lang))}</script>
<style>
:root{font-family:system-ui,"Segoe UI",Tahoma,sans-serif;color:#1c1917}body{margin:0;line-height:1.6}header,main{max-width:960px;margin:0 auto;padding:1rem}
nav{display:flex;justify-content:space-between;align-items:center}.btn{display:inline-block;background:#166534;color:#fff;padding:.6rem 1rem;border-radius:.5rem;text-decoration:none}
.grid{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}article{border:1px solid #e7e5e4;border-radius:.75rem;padding:1rem}svg{max-width:100%;height:auto;border-radius:.5rem}
details{border-bottom:1px solid #e7e5e4;padding:.5rem 0}
</style>
</head>
<body>
<header><nav><strong>${esc(site.brand)}</strong><a hreflang="${other}" lang="${other}" href="${site.origin}/${other}/">${t.switch}</a></nav></header>
<main>
<h1>${esc(t.h1)}</h1>
<p>${esc(t.lead)}</p>
<p><a class="btn" href="${wa}">${t.cta}</a></p>
<h2>${esc(t.toursHeading)}</h2>
<section class="grid">
${cards}
</section>
<h2>${esc(t.faqHeading)}</h2>
${faq}
</main>
</body>
</html>
`;
}

export const sitemap = (site) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${['en', 'ar'].map((l) => `  <url>
    <loc>${site.origin}/${l}/</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${site.origin}/en/"/>
    <xhtml:link rel="alternate" hreflang="ar" href="${site.origin}/ar/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${site.origin}/en/"/>
  </url>`).join('\n')}
</urlset>
`;

export const robots = (site) => `User-agent: *\nAllow: /\n\nSitemap: ${site.origin}/sitemap.xml\n`;
