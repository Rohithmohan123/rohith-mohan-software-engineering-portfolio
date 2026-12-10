# UAE SEO projects

Three independent projects that analyse and improve search visibility for UAE businesses. They start from a real audit of two UAE sites I built (Gomakto and Asides) and follow the findings.

| Project | Language | What it does | Tests |
|---|---|---|---|
| [uae-seo-audit-toolkit](uae-seo-audit-toolkit) | Node.js | Audits a site (15 weighted checks, Arabic/hreflang, JSON-LD, crawl files) and writes a scored report. Gomakto scored 28/100, Asides 69/100 | 6 |
| [dubai-bilingual-seo-landing](dubai-bilingual-seo-landing) | Node.js | Builds English and Arabic (RTL) landing pages with hreflang, structured data, sitemap and robots; scores 100/100 on the audit toolkit | 9 |
| [uae-keyword-content-planner](uae-keyword-content-planner) | Python | Clusters UAE keywords by language, emirate and intent, maps them to pages and finds content gaps | 15 |

Each folder has its own README with the problem, what was built, measured results and what is **not** claimed. None of the projects includes traffic or ranking data, because none has been deployed against real search traffic.

Run any of them from its own folder (see its README). Node 20+ and Python 3.10+; no dependencies to install.
