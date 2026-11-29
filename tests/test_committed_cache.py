"""The committed extraction cache (data/cache) lets judges run the demo with no API key.

Every file in it must be a real model reply for one of the synthetic demo documents and
pass the extractor's own provenance check: the stored readings must equal what the model
replied, for the current prompt version, provider and default model. No other files.
"""

from __future__ import annotations

import hashlib
import json

from backend.config import DEFAULT_CACHE_DIR, DEFAULT_GEMINI_MODEL
from backend.demo_assets import demo_documents
from backend.extraction import Extractor, GeminiProvider


def test_every_cache_file_is_a_genuine_reading_of_a_demo_document():
    demo = {(hashlib.sha256(path.read_bytes()).hexdigest(), doc_type): path for path, doc_type in demo_documents()}
    extractor = Extractor(GeminiProvider(api_key=None, model=DEFAULT_GEMINI_MODEL), use_cache=True, cache_dir=DEFAULT_CACHE_DIR)
    files = sorted(DEFAULT_CACHE_DIR.glob("*"))
    assert files, "data/cache is empty: run scripts\\prime_cache.py"
    for path in files:
        sha256, doc_type, suffix = path.name.split(".")
        assert suffix == "json", path.name
        entry = json.loads(path.read_text(encoding="utf-8"))
        assert (entry["sha256"], entry["document_type"]) == (sha256, doc_type), path.name
        assert (sha256, doc_type) in demo, f"{path.name} is not a reading of a synthetic demo document"
        assert entry["raw_responses"], f"{path.name} has no recorded model reply"
        assert extractor.is_cached(demo[(sha256, doc_type)].read_bytes(), doc_type), f"{path.name} fails the provenance check"


def test_every_demo_document_has_a_cached_reading():
    extractor = Extractor(GeminiProvider(api_key=None, model=DEFAULT_GEMINI_MODEL), use_cache=True, cache_dir=DEFAULT_CACHE_DIR)
    missing = [f"{p.parent.name}/{p.name}" for p, doc_type in demo_documents() if not extractor.is_cached(p.read_bytes(), doc_type)]
    assert missing == []
