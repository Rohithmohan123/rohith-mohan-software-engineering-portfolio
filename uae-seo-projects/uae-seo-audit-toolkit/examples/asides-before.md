# SEO audit: https://asides.in/

**Score 69/100 (grade C)** · audited 2026-12-10

| Status | Area | Finding | Fix |
|---|---|---|---|
| PASS | On-page | Title length 48 is good. | — |
| WARN | On-page | Meta description is 175 characters. | Aim for 70–160 characters. |
| FAIL | On-page | No <h1>. Search engines and screen readers get no main topic. | Add exactly one <h1> stating what the page is about. |
| PASS | Indexing | Canonical URL set. | Add <link rel="canonical" href="https://…">. |
| PASS | Mobile | Viewport meta present. | Add <meta name="viewport" content="width=device-width, initial-scale=1">. |
| PASS | International | Document language "en". | Set <html lang="en"> (or "ar" with dir="rtl"). |
| FAIL | International | No hreflang alternates. No Arabic version is signalled to search engines. | Publish an Arabic page (dir="rtl") and link both with hreflang="en" and hreflang="ar" plus x-default. |
| PASS | Social | Open Graph title, description and image set. | Add og:title, og:description and a 1200×630 og:image. |
| PASS | Structured data | JSON-LD found (Organization). | Add JSON-LD (LocalBusiness / TravelAgency / TouristTrip) with name, url, logo, address (addressCountry "AE"), telephone and sameAs. |
| FAIL | Accessibility / Images | 36/65 images have alt text (55%). | Describe each meaningful image in the alt attribute; use alt="" only for decoration. |
| PASS | Crawling | robots.txt found. | Serve /robots.txt with Sitemap: line and block admin / auth routes. |
| PASS | Crawling | sitemap.xml found. | Generate /sitemap.xml and submit it in Google Search Console. |
| PASS | Indexing | Page is indexable. | Remove noindex on pages that should rank. |
| PASS | On-page | No generic link text found. | Use descriptive anchor text such as "Dubai desert safari packages". |
| PASS | On-page | 7291 characters of visible text. | Add at least 300 characters of useful copy that answers the visitor's question. |
