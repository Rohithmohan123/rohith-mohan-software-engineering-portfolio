import argparse, os
from .analyze import load_keywords, cluster, cannibalisation_risks, coverage
from .report import plan_rows, write_csv, write_markdown


def main(argv=None):
    p = argparse.ArgumentParser(description="Cluster UAE keywords, map them to pages and find content gaps.")
    p.add_argument("keywords", help="CSV with a 'keyword' column; optional 'volume' and 'difficulty'")
    p.add_argument("--pages", help="CSV of existing pages (url,title) to find content gaps")
    p.add_argument("--out", default="out", help="output folder")
    a = p.parse_args(argv)
    kws = load_keywords(a.keywords)
    cl = cluster(kws)
    cover = coverage(cl, a.pages) if a.pages else None
    rows = plan_rows(cl, cover)
    os.makedirs(a.out, exist_ok=True)
    write_csv(rows, os.path.join(a.out, "content_plan.csv"))
    write_markdown(rows, cannibalisation_risks(cl), os.path.join(a.out, "content_plan.md"), any(k.volume for k in kws))
    gaps = sum(r["existing_page"] == "GAP" for r in rows)
    print(f"{len(kws)} keywords -> {len(rows)} clusters" + (f", {gaps} content gaps" if cover else "") + f". Wrote {a.out}/content_plan.csv and .md")
    return rows


if __name__ == "__main__":
    main()
