// Each check returns { id, area, weight, status: pass|warn|fail, message, fix, uaeNote? }.
// Weights add to 100. A warn earns half the weight.
const ldTypes = (ld) => ld.flatMap((b) => [b, ...(b['@graph'] ?? [])]).flatMap((n) => [].concat(n['@type'] ?? []));
const BUSINESS = /^(LocalBusiness|Organization|TravelAgency|TouristTrip|TouristAttraction|ProfessionalService|HomeAndConstructionBusiness|InteriorDesigner|Store|Restaurant|RealEstateAgent|Hotel|LodgingBusiness)$/;

export function runChecks(page, site = {}) {
  const c = [];
  const add = (id, area, weight, status, message, fix, uaeNote) => c.push({ id, area, weight, status, message, fix, uaeNote });
  const t = page.title;

  if (!t) add('title', 'On-page', 12, 'fail', 'No <title> tag.', 'Add a unique title: primary keyword + location + brand, 30–60 characters.');
  else if (t.length < 30) add('title', 'On-page', 12, 'warn', `Title is only ${t.length} characters ("${t}"). It wastes the strongest ranking signal on the page.`, 'Rewrite as "<service> in <emirate> | <brand>" (30–60 characters).', 'UAE searchers add the emirate or area ("Dubai", "Abu Dhabi", "JLT"); include it.');
  else if (t.length > 65) add('title', 'On-page', 12, 'warn', `Title is ${t.length} characters and will be truncated in results.`, 'Trim to 60 characters or fewer.');
  else add('title', 'On-page', 12, 'pass', `Title length ${t.length} is good.`, '');

  const d = page.description;
  if (!d) add('description', 'On-page', 10, 'fail', 'No meta description. Google will write its own snippet from random page text.', 'Write a 70–160 character description with a benefit and a call to action.');
  else if (d.length < 70 || d.length > 165) add('description', 'On-page', 10, 'warn', `Meta description is ${d.length} characters.`, 'Aim for 70–160 characters.');
  else add('description', 'On-page', 10, 'pass', `Meta description length ${d.length} is good.`, '');

  if (page.h1.length === 0) add('h1', 'On-page', 10, 'fail', 'No <h1>. Search engines and screen readers get no main topic.', 'Add exactly one <h1> stating what the page is about.');
  else if (page.h1.length > 1) add('h1', 'On-page', 10, 'warn', `${page.h1.length} <h1> tags found.`, 'Keep a single <h1>; demote the rest to <h2>.');
  else add('h1', 'On-page', 10, 'pass', 'Exactly one <h1>.', '');

  add('canonical', 'Indexing', 6, page.canonical ? 'pass' : 'fail', page.canonical ? 'Canonical URL set.' : 'No canonical link. www / non-www and tracking URLs can split ranking signals.', 'Add <link rel="canonical" href="https://…">.');
  add('viewport', 'Mobile', 4, page.viewport ? 'pass' : 'fail', page.viewport ? 'Viewport meta present.' : 'No viewport meta; page is not mobile-ready.', 'Add <meta name="viewport" content="width=device-width, initial-scale=1">.', 'Most UAE searches happen on mobile.');
  add('lang', 'International', 3, page.lang ? 'pass' : 'fail', page.lang ? `Document language "${page.lang}".` : 'No lang attribute on <html>.', 'Set <html lang="en"> (or "ar" with dir="rtl").');

  const langs = page.hreflang.map((h) => h.lang);
  const hasAr = langs.some((l) => l.startsWith('ar'));
  const hasEn = langs.some((l) => l.startsWith('en'));
  if (site.expectArabic === false) add('hreflang', 'International', 8, 'pass', 'Arabic version not required for this site.', '');
  else if (hasAr && hasEn) add('hreflang', 'International', 8, 'pass', 'English and Arabic alternates declared.', '');
  else add('hreflang', 'International', 8, langs.length ? 'warn' : 'fail', langs.length ? `hreflang declared (${langs.join(', ')}) but English/Arabic pair is incomplete.` : 'No hreflang alternates. No Arabic version is signalled to search engines.', 'Publish an Arabic page (dir="rtl") and link both with hreflang="en" and hreflang="ar" plus x-default.', 'Arabic is an official UAE language; Arabic queries have far less competition for many services.');

  const og = page.og;
  const ogCount = [og.title, og.description, og.image].filter(Boolean).length;
  add('open-graph', 'Social', 6, ogCount === 3 ? 'pass' : ogCount ? 'warn' : 'fail', ogCount === 3 ? 'Open Graph title, description and image set.' : `Open Graph incomplete (${ogCount}/3). Shared links on WhatsApp, LinkedIn and Instagram look bare.`, 'Add og:title, og:description and a 1200×630 og:image.', 'WhatsApp is the main sharing channel in the UAE; link previews drive clicks.');

  const types = ldTypes(page.jsonLd);
  const hasBiz = types.some((x) => BUSINESS.test(x));
  add('structured-data', 'Structured data', 10, page.jsonLd.some((b) => b.__invalid) ? 'fail' : hasBiz ? 'pass' : page.jsonLd.length ? 'warn' : 'fail',
    hasBiz ? `JSON-LD found (${[...new Set(types)].join(', ')}).` : page.jsonLd.length ? 'JSON-LD exists but has no business/organisation type.' : 'No structured data. No eligibility for rich results or a clear business entity.',
    'Add JSON-LD (LocalBusiness / TravelAgency / TouristTrip) with name, url, logo, address (addressCountry "AE"), telephone and sameAs.', 'Include emirate in addressRegion and areaServed; it feeds local results.');

  const { total, missingAlt } = page.images;
  const pct = total ? Math.round(((total - missingAlt) / total) * 100) : 100;
  add('image-alt', 'Accessibility / Images', 8, pct >= 95 ? 'pass' : pct >= 75 ? 'warn' : 'fail', `${total - missingAlt}/${total} images have alt text (${pct}%).`, 'Describe each meaningful image in the alt attribute; use alt="" only for decoration.', 'Image search and Google Lens bring local traffic for design, travel and food.');

  add('robots-txt', 'Crawling', 6, site.robotsTxt === 'present' ? 'pass' : site.robotsTxt === 'missing' ? 'fail' : 'warn', site.robotsTxt === 'present' ? 'robots.txt found.' : site.robotsTxt === 'missing' ? 'robots.txt returns 404 (served the app shell instead).' : 'robots.txt not checked.', 'Serve /robots.txt with Sitemap: line and block admin / auth routes.');
  add('sitemap', 'Crawling', 6, site.sitemap === 'present' ? 'pass' : site.sitemap === 'missing' ? 'fail' : 'warn', site.sitemap === 'present' ? 'sitemap.xml found.' : site.sitemap === 'missing' ? 'sitemap.xml returns 404; new pages are discovered slowly.' : 'sitemap.xml not checked.', 'Generate /sitemap.xml and submit it in Google Search Console.');
  add('indexable', 'Indexing', 5, /noindex/i.test(page.robotsMeta ?? '') ? 'fail' : 'pass', /noindex/i.test(page.robotsMeta ?? '') ? 'Page is set to noindex.' : 'Page is indexable.', 'Remove noindex on pages that should rank.');
  add('link-text', 'On-page', 3, page.anchors.genericText ? 'warn' : 'pass', page.anchors.genericText ? `${page.anchors.genericText} links use generic text such as "read more".` : 'No generic link text found.', 'Use descriptive anchor text such as "Dubai desert safari packages".');
  add('content', 'On-page', 3, page.textLength >= 300 ? 'pass' : 'warn', `${page.textLength} characters of visible text.`, 'Add at least 300 characters of useful copy that answers the visitor\'s question.');
  return c;
}

export function score(checks) {
  const total = checks.reduce((s, x) => s + x.weight, 0);
  const got = checks.reduce((s, x) => s + (x.status === 'pass' ? x.weight : x.status === 'warn' ? x.weight / 2 : 0), 0);
  return Math.round((got / total) * 100);
}
export const grade = (s) => (s >= 90 ? 'A' : s >= 75 ? 'B' : s >= 60 ? 'C' : s >= 40 ? 'D' : 'F');
