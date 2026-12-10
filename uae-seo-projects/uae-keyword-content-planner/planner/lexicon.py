"""Word lists for UAE keyword analysis (English and Arabic). Extend these rather than editing the logic."""

EMIRATES = {
    "dubai": ["dubai", "دبي", "jumeirah", "jlt", "marina", "downtown dubai", "deira", "business bay"],
    "abu dhabi": ["abu dhabi", "أبوظبي", "ابوظبي", "yas island", "saadiyat"],
    "sharjah": ["sharjah", "الشارقة"],
    "ajman": ["ajman", "عجمان"],
    "ras al khaimah": ["ras al khaimah", "rak", "رأس الخيمة"],
    "fujairah": ["fujairah", "الفجيرة"],
    "umm al quwain": ["umm al quwain", "أم القيوين"],
    "uae": ["uae", "emirates", "الإمارات", "الامارات", "للإمارات", "للامارات"],
}

# Intent cues. First match wins in this order: transactional > commercial > navigational > informational.
INTENT = {
    "transactional": ["book", "booking", "buy", "price", "prices", "cost", "quote", "near me", "package", "packages", "tickets", "hire",
                      "حجز", "احجز", "سعر", "أسعار", "اسعار", "تكلفة", "عروض"],
    "commercial": ["best", "top", "cheap", "affordable", "vs", "review", "reviews", "compare", "luxury", "company", "companies", "agency",
                   "أفضل", "افضل", "شركة", "شركات", "رخيص", "فاخر"],
    "navigational": ["login", "official", "website", "contact", "تسجيل الدخول"],
    "informational": ["how", "what", "when", "guide", "tips", "ideas", "requirements", "apply", "weather", "is it", "can i",
                      "كيف", "ما هو", "دليل", "نصائح", "أفكار", "متى", "استخرج"],
}

INTENT_WEIGHT = {"transactional": 1.0, "commercial": 0.8, "informational": 0.5, "navigational": 0.2}
# Content type that fits each intent; a page should serve one intent.
PAGE_TYPE = {"transactional": "service / product page", "commercial": "comparison or category page", "informational": "guide / blog article", "navigational": "brand or contact page"}

STOP = {"in", "the", "a", "an", "for", "to", "of", "and", "from", "with", "near", "me", "uae", "on", "at", "wear",
        "من", "في", "الى", "إلى", "على", "مع", "عن"}

# Words that mean the same thing for page targeting. Applied after plural folding.
SYNONYMS = {"designer": "design", "decoration": "decor", "fitout": "fit", "renovation": "renovation"}
