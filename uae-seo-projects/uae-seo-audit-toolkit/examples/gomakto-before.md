# SEO audit: https://www.gomakto.com/

**Score 28/100 (grade F)** · audited 2026-12-10

| Status | Area | Finding | Fix |
|---|---|---|---|
| WARN | On-page | Title is only 7 characters ("Gomakto"). It wastes the strongest ranking signal on the page. | Rewrite as "<service> in <emirate> | <brand>" (30–60 characters). |
| FAIL | On-page | No meta description. Google will write its own snippet from random page text. | Write a 70–160 character description with a benefit and a call to action. |
| FAIL | On-page | No <h1>. Search engines and screen readers get no main topic. | Add exactly one <h1> stating what the page is about. |
| FAIL | Indexing | No canonical link. www / non-www and tracking URLs can split ranking signals. | Add <link rel="canonical" href="https://…">. |
| PASS | Mobile | Viewport meta present. | Add <meta name="viewport" content="width=device-width, initial-scale=1">. |
| PASS | International | Document language "en". | Set <html lang="en"> (or "ar" with dir="rtl"). |
| FAIL | International | No hreflang alternates. No Arabic version is signalled to search engines. | Publish an Arabic page (dir="rtl") and link both with hreflang="en" and hreflang="ar" plus x-default. |
| FAIL | Social | Open Graph incomplete (0/3). Shared links on WhatsApp, LinkedIn and Instagram look bare. | Add og:title, og:description and a 1200×630 og:image. |
| FAIL | Structured data | No structured data. No eligibility for rich results or a clear business entity. | Add JSON-LD (LocalBusiness / TravelAgency / TouristTrip) with name, url, logo, address (addressCountry "AE"), telephone and sameAs. |
| WARN | Accessibility / Images | 43/50 images have alt text (86%). | Describe each meaningful image in the alt attribute; use alt="" only for decoration. |
| FAIL | Crawling | robots.txt returns 404 (served the app shell instead). | Serve /robots.txt with Sitemap: line and block admin / auth routes. |
| FAIL | Crawling | sitemap.xml returns 404; new pages are discovered slowly. | Generate /sitemap.xml and submit it in Google Search Console. |
| PASS | Indexing | Page is indexable. | Remove noindex on pages that should rank. |
| PASS | On-page | No generic link text found. | Use descriptive anchor text such as "Dubai desert safari packages". |
| PASS | On-page | 4926 characters of visible text. | Add at least 300 characters of useful copy that answers the visitor's question. |
