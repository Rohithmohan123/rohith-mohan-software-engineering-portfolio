import os, tempfile, unittest, csv
from planner.analyze import analyze, cluster, cannibalisation_risks, coverage, load_keywords
from planner.cli import main

HERE = os.path.dirname(__file__)
DATA = os.path.join(HERE, "..", "data")


class Analyze(unittest.TestCase):
    def test_emirate_and_language(self):
        self.assertEqual(analyze("desert safari dubai price").emirate, "dubai")
        self.assertEqual(analyze("رحلة يوم الى أبوظبي من دبي").emirate, "abu dhabi")   # first-mentioned emirate is the destination
        self.assertEqual(analyze("رحلة يوم الى أبوظبي").emirate, "abu dhabi")
        self.assertEqual(analyze("umrah packages from uae").emirate, "uae")
        self.assertEqual(analyze("abu dhabi day trip from dubai").emirate, "abu dhabi")
        self.assertEqual(analyze("فيزا للإمارات").emirate, "uae")
        self.assertIsNone(analyze("holiday packages").emirate)
        self.assertEqual(analyze("حجز سفاري").language, "ar")

    def test_word_boundaries(self):
        self.assertIsNone(analyze("moderate guide").emirate)
        self.assertEqual(analyze("fun in rak").emirate, "ras al khaimah")
        self.assertIsNone(analyze("rake tool").emirate)

    def test_intent(self):
        self.assertEqual(analyze("book desert safari").intent, "transactional")
        self.assertEqual(analyze("best travel agency in dubai").intent, "commercial")
        self.assertEqual(analyze("how to apply for dubai tourist visa").intent, "informational")
        self.assertEqual(analyze("desert safari with bbq dinner dubai").intent, "commercial")
        self.assertEqual(analyze("حجز سفاري صحراء دبي").intent, "transactional")

    def test_head_term_ignores_place_and_intent(self):
        a, b = analyze("desert safari dubai price"), analyze("dubai desert safari booking")
        self.assertEqual(a.head, b.head)
        self.assertEqual(a.head, "desert safari")


class Clustering(unittest.TestCase):
    def test_clusters_and_priority(self):
        kws = load_keywords(os.path.join(DATA, "travel_keywords.csv"))
        cl = cluster(kws)
        self.assertLess(len(cl), len(kws))
        safari = next(c for c in cl if c.head == "desert safari" and c.language == "en")
        self.assertGreaterEqual(len(safari.keywords), 3)
        self.assertEqual(cl[0].priority(), max(c.priority() for c in cl))

    def test_volume_changes_ranking(self):
        low = cluster([analyze("book safari dubai", 10), analyze("book cruise dubai", 5000)])
        self.assertEqual(low[0].head, "cruise")

    def test_subset_merge_groups_variants(self):
        cl = cluster([analyze("dhow cruise dubai marina tickets"), analyze("dhow cruise dubai marina dinner price")])
        self.assertEqual(len(cl), 1)

    def test_languages_not_mixed(self):
        self.assertEqual(len(cluster([analyze("book desert safari"), analyze("حجز سفاري")])), 2)

    def test_difficulty_discounts(self):
        easy, hard = cluster([analyze("book safari dubai", 100, 0)])[0], cluster([analyze("book safari dubai", 100, 100)])[0]
        self.assertAlmostEqual(hard.priority() / easy.priority(), 0.5, places=2)

    def test_guide_and_buyer_keywords_are_split_and_flagged(self):
        cl = cluster([analyze("visa requirements for uae"), analyze("book uae visa")])
        self.assertEqual(len(cl), 2)
        self.assertEqual(len(cannibalisation_risks(cl)), 1)

    def test_no_risk_when_only_one_kind(self):
        self.assertEqual(cannibalisation_risks(cluster([analyze("book desert safari"), analyze("desert safari price")])), [])

    def test_stemming_and_synonyms(self):
        self.assertEqual(analyze("luxury majlis design").head, analyze("majlis designers").head)
        self.assertEqual(analyze("best interior designers in dubai").head, analyze("interior design company in dubai").head)


class Gaps(unittest.TestCase):
    def test_gomakto_has_only_a_home_page_so_everything_is_a_gap(self):
        cl = cluster(load_keywords(os.path.join(DATA, "travel_keywords.csv")))
        cov = coverage(cl, os.path.join(DATA, "gomakto_existing_pages.csv"))
        self.assertTrue(all(v == "GAP" for v in cov.values()))

    def test_existing_page_is_matched(self):
        with tempfile.TemporaryDirectory() as d:
            p = os.path.join(d, "p.csv")
            with open(p, "w") as f:
                f.write("url,title\n/safari/,Desert Safari Dubai | Brand\n")
            cov = coverage(cluster([analyze("book desert safari dubai")]), p)
            self.assertEqual(list(cov.values()), ["/safari/"])


class Cli(unittest.TestCase):
    def test_end_to_end(self):
        with tempfile.TemporaryDirectory() as d:
            rows = main([os.path.join(DATA, "travel_keywords.csv"), "--pages", os.path.join(DATA, "gomakto_existing_pages.csv"), "--out", d])
            self.assertGreater(len(rows), 10)
            with open(os.path.join(d, "content_plan.csv"), encoding="utf-8-sig") as f:
                self.assertEqual(len(list(csv.DictReader(f))), len(rows))
            with open(os.path.join(d, "content_plan.md"), encoding="utf-8") as f:
                self.assertIn("# UAE keyword and content plan", f.read())


if __name__ == "__main__":
    unittest.main()
