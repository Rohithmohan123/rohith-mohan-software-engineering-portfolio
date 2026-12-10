from __future__ import annotations
import csv, re
from dataclasses import dataclass, field
from .lexicon import EMIRATES, INTENT, INTENT_WEIGHT, PAGE_TYPE, STOP, SYNONYMS

ARABIC = re.compile(r"[؀-ۿ]")
ORDER = ["transactional", "commercial", "navigational", "informational"]


@dataclass
class Keyword:
    text: str
    volume: int | None = None
    difficulty: int | None = None   # 0-100, supplied by the user's SEO tool; optional
    language: str = "en"
    emirate: str | None = None
    intent: str = "informational"
    head: str = ""


def _has(text: str, cue: str) -> bool:
    if ARABIC.search(cue):
        return cue in text
    return re.search(rf"(?<![a-z]){re.escape(cue)}(?![a-z])", text) is not None


def detect_emirate(text: str) -> str | None:
    """The emirate mentioned first in the keyword ("abu dhabi day trip from dubai" is an Abu Dhabi page). UAE-wide only if no emirate is named."""
    t = text.lower()
    found = []
    for emirate, cues in EMIRATES.items():
        if emirate == "uae":
            continue
        for c in cues:
            m = re.search(re.escape(c.lower()) if ARABIC.search(c) else rf"(?<![a-z]){re.escape(c.lower())}(?![a-z])", t)
            if m:
                found.append((m.start(), emirate))
    if found:
        return min(found)[1]
    return "uae" if any(_has(t, c.lower()) for c in EMIRATES["uae"]) else None


def detect_intent(text: str) -> str:
    t = text.lower()
    for name in ORDER:
        if any(_has(t, c) for c in INTENT[name]):
            return name
    return "commercial"   # no cue: a bare service phrase (e.g. "desert safari with bbq dinner") is someone shopping around


def _fold(w: str) -> str:
    """Naive plural fold ("tours" -> "tour") that leaves words like "majlis", "bus" and "glass" alone."""
    if len(w) > 4 and w.endswith("s") and not w.endswith(("ss", "is", "us")) and not ARABIC.search(w):
        w = w[:-1]
    return SYNONYMS.get(w, w)


def head_term(text: str, emirate: str | None) -> str:
    """The topic left after removing place, intent and filler words. Keywords with the same head belong to one cluster."""
    t = text.lower()
    for cues in EMIRATES.values():
        for c in sorted(cues, key=len, reverse=True):
            t = re.sub(rf"(?<![a-z]){re.escape(c.lower())}(?![a-z])" if not ARABIC.search(c) else re.escape(c), " ", t)
    cues = {c for names in INTENT.values() for c in names}
    words = [w for w in re.split(r"[^\w؀-ۿ]+", t) if w and w not in STOP and w not in cues]
    words = [_fold(w) for w in words]
    return " ".join(sorted(set(words)))


def analyze(text: str, volume=None, difficulty=None) -> Keyword:
    em = detect_emirate(text)
    return Keyword(text=text.strip(), volume=volume, difficulty=difficulty, language="ar" if ARABIC.search(text) else "en",
                   emirate=em, intent=detect_intent(text), head=head_term(text, em))


def load_keywords(path: str) -> list[Keyword]:
    out = []
    with open(path, newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            if not (r.get("keyword") or "").strip():
                continue
            num = lambda v: int(v) if (v or "").strip().isdigit() else None
            out.append(analyze(r["keyword"], num(r.get("volume")), num(r.get("difficulty"))))
    return out


@dataclass
class Cluster:
    head: str
    language: str
    keywords: list[Keyword] = field(default_factory=list)

    @property
    def intents(self): return sorted({k.intent for k in self.keywords})
    @property
    def emirates(self): return sorted({k.emirate for k in self.keywords if k.emirate})
    @property
    def primary_intent(self):
        return max(self.intents, key=lambda i: (sum(k.intent == i for k in self.keywords), INTENT_WEIGHT[i]))

    def priority(self) -> float:
        """Transparent score: intent weight x demand x local boost, discounted by difficulty.
        Without volume data every keyword counts as 1, so the score ranks by intent and locality only."""
        total = 0.0
        for k in self.keywords:
            demand = k.volume if k.volume is not None else 1
            local = 1.25 if k.emirate and k.emirate != "uae" else 1.0
            ease = 1 - (k.difficulty or 0) / 200       # difficulty 100 halves the value
            total += INTENT_WEIGHT[k.intent] * demand * local * ease
        return round(total, 2)


def cluster(keywords: list[Keyword]) -> list[Cluster]:
    """Group keywords by topic. A keyword joins the cluster with the shortest head whose words are all inside the keyword's own head
    (so "cruise dhow" absorbs "cruise dhow dinner"). Guides (informational) and buyer pages never share a cluster, and languages are
    never mixed, because each cluster becomes one URL with one purpose."""
    groups: dict[tuple[str, str, bool], Cluster] = {}
    for k in sorted(keywords, key=lambda k: len(k.head.split())):
        words, guide = set(k.head.split()), k.intent == "informational"
        key = next(((h, l, g) for (h, l, g) in groups if l == k.language and g == guide and h and set(h.split()) <= words), None)
        key = key or (k.head or k.text.lower(), k.language, guide)
        groups.setdefault(key, Cluster(key[0], k.language)).keywords.append(k)
    return sorted(groups.values(), key=lambda c: (-c.priority(), c.head, c.primary_intent))


def cannibalisation_risks(clusters: list[Cluster]) -> list[str]:
    """Topics that need a guide AND a buyer page. They must be separate URLs that link to each other; one URL cannot rank well for both."""
    risks = []
    for lang in {c.language for c in clusters}:
        by_head: dict[str, set[str]] = {}
        for c in clusters:
            if c.language == lang:
                by_head.setdefault(c.head, set()).add("guide" if c.primary_intent == "informational" else "buyer")
        risks += [f'"{h}" ({lang}) has both guide and buyer keywords: publish a guide and a service page as two URLs, link them, and do not target both on one URL.'
                  for h, kinds in sorted(by_head.items()) if kinds == {"guide", "buyer"}]
    return risks


def coverage(clusters: list[Cluster], pages_csv: str) -> dict[str, str]:
    """Match each cluster to an existing page by head-term words found in the page title. Missing = content gap."""
    pages = []
    with open(pages_csv, newline="", encoding="utf-8") as f:
        pages = [(r["url"], r["title"].lower()) for r in csv.DictReader(f)]
    result = {}
    for c in clusters:
        words = [w for w in c.head.split() if len(w) > 2]
        hit = next((u for u, t in pages if words and all(w[:5] in t for w in words)), None)
        result[c.head] = hit or "GAP"
    return result
