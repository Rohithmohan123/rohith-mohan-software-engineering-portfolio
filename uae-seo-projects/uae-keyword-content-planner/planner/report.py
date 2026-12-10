import csv
from .lexicon import PAGE_TYPE


def plan_rows(clusters, cover=None):
    rows = []
    for i, c in enumerate(clusters, 1):
        em = ", ".join(c.emirates) or "UAE-wide"
        slug = "-".join(c.head.split()) or "page"
        lang = "/ar" if c.language == "ar" else ""
        rows.append({"rank": i, "topic": c.head, "language": c.language, "intent": c.primary_intent, "page_type": PAGE_TYPE[c.primary_intent],
                     "emirates": em, "keywords": len(c.keywords), "priority": c.priority(),
                     "suggested_url": f"{lang}/{slug}/", "existing_page": (cover or {}).get(c.head, "not checked"),
                     "example_keywords": " | ".join(k.text for k in c.keywords[:3])})
    return rows


def write_csv(rows, path):
    with open(path, "w", newline="", encoding="utf-8-sig") as f:   # utf-8-sig so Excel shows Arabic correctly
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader(); w.writerows(rows)


def write_markdown(rows, risks, path, has_volumes):
    gaps = [r for r in rows if r["existing_page"] == "GAP"]
    out = ["# UAE keyword and content plan", "",
           f"**{sum(r['keywords'] for r in rows)} keywords → {len(rows)} topic clusters → {len(rows)} target pages** "
           + (f"({len(gaps)} not covered by any existing page)" if any(r["existing_page"] != "not checked" for r in rows) else ""), "",
           "" if has_volumes else "> No search-volume data was supplied, so priority ranks by intent and local targeting only. Add a `volume` column from Google Search Console or Keyword Planner for demand-weighted ranking.", "",
           "| # | Topic | Lang | Intent | Page type | Emirates | Kw | Priority | Suggested URL | Existing page |", "|---|---|---|---|---|---|---|---|---|---|"]
    out += [f"| {r['rank']} | {r['topic']} | {r['language']} | {r['intent']} | {r['page_type']} | {r['emirates']} | {r['keywords']} | {r['priority']} | `{r['suggested_url']}` | {r['existing_page']} |" for r in rows]
    if risks:
        out += ["", "## Keyword cannibalisation risks", ""] + [f"- {x}" for x in risks]
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(out) + "\n")
