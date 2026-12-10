# UAE Keyword & Content Planner

A Python (standard library only) tool that takes a list of search keywords, understands them the way the UAE market searches, and turns them into a **page-by-page content plan**: which URL to build, for which intent, in which language, targeting which emirate, and which topics your site does not cover yet.

> Independent project. The two sample keyword lists are **my own seed lists** for the travel and interior-design sectors of the two UAE sites I built (Gomakto and Asides). They are not real search-volume data; the tool accepts real volumes when you have them.

## The problem

UAE searchers mix English and Arabic, add an emirate or area ("Sharjah", "JLT"), and have very different intent ("desert safari price" is a buyer, "what to wear on a desert safari" is a reader). Most small-business sites have one home page and no plan, so they rank for none of it. A flat keyword list does not say what to build.

## What it does

| Step | Detail |
|---|---|
| Language | Detects Arabic vs English per keyword (they are never mixed in one cluster; link the pages with hreflang) |
| Emirate | Dubai, Abu Dhabi, Sharjah, Ajman, Ras Al Khaimah, Fujairah, Umm Al Quwain or UAE-wide, in English and Arabic, including areas (JLT, Marina, Yas Island). The first emirate named wins, so "abu dhabi day trip from dubai" is an Abu Dhabi page |
| Intent | Transactional, commercial, informational or navigational, using English and Arabic cue words |
| Clustering | Removes place, intent and filler words to find the topic, then merges variants ("cruise dhow" absorbs "dhow cruise dubai marina dinner price") |
| Page mapping | One cluster = one suggested URL (`/ar/` prefix for Arabic) and a page type (service page, comparison page, guide) |
| Priority | Intent weight × demand × local boost, discounted by difficulty. Without volumes it ranks by intent and locality only, and says so in the report |
| Cannibalisation | Flags topics that need both a guide and a service page as separate, linked URLs |
| Content gaps | Compares clusters with an existing-pages CSV and marks `GAP` where no page title covers the topic |

## Real result on the Gomakto site

`examples/gomakto-travel/content_plan.md`:

- **30 seed keywords → 20 topic clusters → 20 target pages**
- The live site's only indexed page has the title `Gomakto` (found in my 10 Dec 2026 audit), so **all 20 topics are content gaps**
- Highest-priority builds: Desert safari (Dubai), Holiday packages (Dubai/Sharjah/UAE-wide), Dhow cruise (Dubai Marina), Arabic safari page, Umrah packages (Sharjah/UAE)
- Flagged: *desert safari* needs a service page **and** a separate "what to wear" guide, linked together

`examples/asides-design/` does the same for interior design (16 keywords → 10 clusters, including a Majlis design topic and Arabic villa-design pages).

## Impact (and what I do not claim)

- **Measured:** the planner turns an unstructured list into a ranked build order, shows the coverage gap, and catches the one-URL-for-two-intents mistake before pages are written. 15 automated tests cover language, emirate, intent, clustering, scoring, gap matching and the CLI.
- **Not claimed:** no ranking, traffic or revenue figures. The sample keywords are not volume data, so priorities are directional. Add real `volume` and `difficulty` columns from Google Search Console or Keyword Planner and the ranking becomes demand-weighted.

## Usage

Python 3.10+. No installation.

```bash
python3 -m planner.cli data/travel_keywords.csv --pages data/gomakto_existing_pages.csv --out out
python3 -m planner.cli my_keywords.csv --out out      # columns: keyword[,volume][,difficulty]
python3 -m unittest discover -s tests                 # 15 tests
```

Outputs `content_plan.csv` (opens correctly in Excel with Arabic) and `content_plan.md`.

## Limitations

- Rule-based, not machine learning: add cue words in `planner/lexicon.py` as you find gaps. Arabic handling is by word list, not morphology.
- Broad heads such as "interior design" collect many sub-services in one cluster; split those manually by modifier (villa, apartment, office).
- Gap matching reads page titles only; it does not crawl the site.
