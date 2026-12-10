# UAE SEO Audit Toolkit

A zero-dependency Node.js command-line tool that audits a business website for search-engine readiness and explains **what to fix first and why it matters in the UAE market**: bilingual English/Arabic signals, WhatsApp link previews, emirate-level local targeting, structured data and crawl files. It produces a scored HTML, Markdown and JSON report.

> Independent project. The two audited sites are real UAE-facing sites I built at Elif Consultancy & Services (Gomakto, Asides). The audit was run on **10 Dec 2026** in a live browser. The "after" page is a **proposed** fix and has not been deployed to the client.

## Why I built it

I wanted to know how search-ready the sites I had built actually were. Manual checking misses things, so I turned the checklist into a repeatable tool. It found real gaps in my own work, which is the point of a tool like this.

## What the audit found (real data, 10 Dec 2026)

| Check | Gomakto (travel) | Asides (interior design) |
|---|---|---|
| Title | `Gomakto` (7 characters, no keyword or location) | 48 characters, good |
| Meta description | **Missing** | Present but 175 characters (cut off in results) |
| `<h1>` | **None** | **None** |
| Canonical | **Missing** | Set |
| Open Graph (WhatsApp/LinkedIn preview) | **None** | Partial (description is short) |
| Structured data | **None** | Organization JSON-LD |
| Arabic / hreflang | **None** | **None** |
| Images with alt text | 43 of 50 | 36 of 65 |
| robots.txt and sitemap.xml | **Both return 404** | Both present |
| **Score** | **28 / 100 (F)** | **69 / 100 (C)** |

## What I changed (proposed fix for Gomakto)

`fixtures/gomakto-after.html` applies the fixes the report ranks highest:

1. Rewrote the title to `Holiday Packages from Dubai & UAE | Gomakto Travel` (keyword + market + brand).
2. Added a 130-character meta description with a call to action.
3. Added one descriptive `<h1>` and kept the existing `<h2>` structure.
4. Added canonical, Open Graph title/description/image, and `TravelAgency` JSON-LD with `addressCountry: AE`.
5. Declared `en`, `ar` and `x-default` alternates (the Arabic page itself still has to be written).
6. Added alt text to the 7 images that lacked it. `robots.txt` and `sitemap.xml` are marked as served.

**Result: 28 → 100 on this tool's scoring.** That number measures *technical readiness*, not rankings.

## Impact (and what I do not claim)

- **Measured:** 8 failing checks on Gomakto and 3 on Asides, ranked by weight so the team knows the order of work.
- **Expected, not proven:** a descriptive title and meta description normally improve click-through from results; Open Graph tags change how links look when shared on WhatsApp, the main sharing channel in the UAE; hreflang opens the Arabic search market. I have **no traffic or ranking data** for these sites, so I do not claim a traffic increase. The next step is to deploy the fixes and compare Google Search Console clicks for 4–8 weeks.

## Usage

Requires Node.js 20+. No `npm install` needed.

```bash
node bin/cli.js https://example.ae                       # audit a live URL (also checks /robots.txt and /sitemap.xml)
node bin/cli.js https://example.ae --out report          # also write report.html, report.md, report.json
node bin/cli.js --file page.html --url https://example.ae --robots missing --sitemap missing
node bin/cli.js https://example.ae --no-arabic           # English-only site: skip the Arabic check
npm test                                                 # 6 tests
```

## How it works

| File | Role |
|---|---|
| `src/parse.js` | Tolerant HTML reader (title, meta, canonical, hreflang, headings, images, JSON-LD) |
| `src/checks.js` | 15 weighted checks; each returns finding, fix and a UAE-specific note |
| `src/audit.js` | Runs a local file or a live URL and its crawl files |
| `src/report.js` | HTML (with "fix first" list), Markdown and JSON output |
| `fixtures/build-fixtures.mjs` | Rebuilds the three snapshots from the measured values |
| `test/audit.test.js` | Parser, scoring, regressions (noindex, invalid JSON-LD) |

## Limitations

- Reads the HTML the server returns; it does not run JavaScript, so a site that injects tags only in the browser will be under-scored.
- Does not measure page speed, backlinks or rankings.
- Fixtures are reconstructed from measured values, not copies of client source.
