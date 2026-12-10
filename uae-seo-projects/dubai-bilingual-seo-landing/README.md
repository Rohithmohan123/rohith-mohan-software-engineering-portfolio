# Dubai Bilingual SEO Landing (English + Arabic)

A static site generator that turns one JSON content file into two search-ready landing pages for a UAE tourism business: an English page and an Arabic page (right-to-left), linked with `hreflang`, with structured data, a sitemap and robots.txt.

> Independent project with a **demo brand** ("Sample Dubai Tours"); prices, phone numbers and the domain are placeholders. It applies the fixes recommended in my [UAE SEO Audit Toolkit](../uae-seo-audit-toolkit) case study, where the live travel site I built scored 28/100.

## The problem it solves

Most UAE small-business sites are English-only and ship without the basics: no description, no heading, no structured data, no Arabic page. The audit of a real travel site showed exactly that. This project is the "what good looks like" reference build, designed so the fixes cannot drift apart between languages because both pages come from the same data.

## What I built

| Area | What the generator does |
|---|---|
| Bilingual | `/en/` and `/ar/` from one `content/site.json`; Arabic has `lang="ar" dir="rtl"` and its own translated title, description, headings, FAQ and tour text |
| International SEO | Reciprocal `hreflang` (`en`, `ar`, `x-default`), self-referencing canonical, `og:locale` `en_AE` / `ar_AE` |
| Structured data | `TravelAgency` (address country `AE`, languages, areas served), three `TouristTrip` offers in AED, and `FAQPage`, in each language |
| Crawling | `sitemap.xml` with `xhtml:link` alternates, `robots.txt` pointing to it |
| Sharing | Open Graph + Twitter card with a 1200×630 PNG, and a WhatsApp booking link prefilled in the visitor's language |
| Speed | No JavaScript, no framework, no image requests: pages are about 7 KB (English) and 9 KB (Arabic), graphics are inline SVG with `aria-label` text |
| Accessibility | One `<h1>`, descriptive link text, `details` for the FAQ (works without scripts) |

## Measured results

- **UAE SEO Audit Toolkit score: 100/100 for both pages** (the same rules that gave the live site 28/100). This proves technical readiness, not rankings.
- **9 automated tests pass** (`npm test`): title and description length, one `h1`, `lang`/`dir`, canonical, JSON-LD validity and types, reciprocal hreflang, sitemap/robots/OG image presence, accessible SVG names, and a check that the Arabic page is genuinely Arabic.
- A test **caught my own mistake**: the first English title was 73 characters and would have been truncated in results. I shortened it, and the test now guards it.

## What I do not claim

I have no traffic or ranking data, because this is a demo with placeholder content. The expected benefits (Arabic-query coverage, richer results from the structured data, better WhatsApp previews) are standard SEO practice, not measurements from this project. Real deployment would need a native Arabic copy review.

## Run it

```bash
npm run build     # writes dist/ (en/, ar/, sitemap.xml, robots.txt, og.png)
npm test          # 9 tests
npm run serve     # preview dist/
```

To reuse it for a real business, edit `content/site.json` (brand, `origin`, phone, tours, FAQ, both languages) and replace `public/og.png`.

## Structure

```
content/site.json     all copy, tours and FAQ in English and Arabic
src/render.mjs        page template, JSON-LD, sitemap, robots
src/build.mjs         writes dist/
test/site.test.js     SEO and bilingual checks
public/og.png         1200x630 share image (placeholder art)
```
