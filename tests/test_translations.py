"""Hindi and Marathi translations of the website (web/public/locales).

* Every English key exists in hi and mr, with the same placeholders and markup.
* Translations are not English copies, and every key the code uses exists.
* Scheme names, descriptions and scenario labels in en.json match the backend exactly,
  otherwise the site would silently fall back to English for them.
* Every sentence the backend can show a citizen (verdict reasons, rule results, review
  reasons, fact flags, officer decisions, API errors) matches a template in the message
  catalogue and translates fully. This mirrors web/src/msgcat.ts, so a backend wording
  change that the site could no longer translate fails here.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

import pytest
import yaml

from backend.config import REPO_ROOT
from backend.seed import SEED_PROFILES

LOCALES = REPO_ROOT / "web" / "public" / "locales"
SRC = REPO_ROOT / "web" / "src"
LANGS = ("hi", "mr")


def load(lang: str) -> dict[str, str]:
    return json.loads((LOCALES / f"{lang}.json").read_text(encoding="utf-8"))


EN = load("en")
DICTS = {lang: load(lang) for lang in LANGS}
PLACEHOLDER = re.compile(r"\{(\w+)\}")
TAG = re.compile(r"</?(\w+)>")
DEVANAGARI = re.compile(r"[ऀ-ॿ]")
# Strings that are only placeholders, punctuation or codes in every language.
NO_SCRIPT_NEEDED = {"msg.sep.comma", "msg.issue.conflictPart", "date.time", "date.day"}


# --- Completeness ---------------------------------------------------------------------------


@pytest.mark.parametrize("lang", LANGS)
def test_every_english_key_is_translated(lang):
    missing = sorted(set(EN) - set(DICTS[lang]))
    assert missing == [], f"{lang}.json is missing {len(missing)} key(s): {missing[:20]}"


@pytest.mark.parametrize("lang", LANGS)
def test_no_keys_that_english_does_not_have(lang):
    assert sorted(set(DICTS[lang]) - set(EN)) == []


@pytest.mark.parametrize("lang", LANGS)
def test_placeholders_and_markup_match_english(lang):
    problems = []
    for key, english in EN.items():
        text = DICTS[lang].get(key, "")
        if set(PLACEHOLDER.findall(english)) != set(PLACEHOLDER.findall(text)):
            problems.append(f"{key}: placeholders {PLACEHOLDER.findall(english)} vs {PLACEHOLDER.findall(text)}")
        if sorted(TAG.findall(english)) != sorted(TAG.findall(text)):
            problems.append(f"{key}: markup {TAG.findall(english)} vs {TAG.findall(text)}")
    assert problems == []


@pytest.mark.parametrize("lang", LANGS)
def test_translations_are_written_in_devanagari(lang):
    untranslated = [k for k, v in DICTS[lang].items()
                    if k not in NO_SCRIPT_NEEDED and v.strip() and not DEVANAGARI.search(v)]
    assert untranslated == []


def test_review_file_matches_the_language_files():
    import sys

    sys.path.insert(0, str(REPO_ROOT / "scripts"))
    import translations_review

    review = (REPO_ROOT / "translations-review.md").read_text(encoding="utf-8")
    assert review == translations_review.render(), "re-run: .venv\\Scripts\\python.exe scripts\\translations_review.py"


def test_every_key_used_in_the_code_exists_in_english():
    patterns = [
        re.compile(r"\bt\(\s*\"([^\"$`]+)\""),
        re.compile(r"\bk=\"([^\"]+)\""),
        re.compile(r"\b(?:key|title|titleKey|leadKey|tag|word)\s*[:=]\s*\"([a-z][A-Za-z0-9_-]*\.[A-Za-z0-9_.-]+)\""),
    ]
    used = set()
    for path in SRC.rglob("*.ts*"):
        text = path.read_text(encoding="utf-8")
        for p in patterns:
            used.update(p.findall(text))
    missing = sorted(k for k in used if k not in EN)
    assert missing == []
    assert len(used) > 150  # the scan really found the keys


# --- Backend texts the site translates by key -----------------------------------------------


def test_scheme_texts_in_english_match_the_rulesets():
    for path in sorted((REPO_ROOT / "schemes").glob("*.yaml")):
        scheme = yaml.safe_load(path.read_text(encoding="utf-8"))
        assert EN[f"scheme.{scheme['id']}.name"] == scheme["name"]
        assert EN[f"scheme.{scheme['id']}.description"] == scheme["description"]


def test_scenario_labels_in_english_match_the_seed_profiles():
    for seed in SEED_PROFILES:
        assert EN[f"scenario.{seed.id}"] == seed.label


# --- The message catalogue (mirror of web/src/msgcat.ts) -------------------------------------

LISTS = {"failed": "; ", "passed": "; ", "problems": "; ", "details": "; ", "groups": " vs ", "others": ", "}
KINDS = {"scheme": "scheme", "field": "field", "doc": "doc", "docs": "docs", "from": "verdict", "to": "verdict",
         "verdict": "verdict", "issue": "msg", "problem": "msg"}
BACKEND_FIELDS = {"name": "Name", "date_of_birth": "Date of birth", "state": "State", "annual_income_inr": "Annual income",
                  "marks_percent": "Marks percentage", "id_last4": "ID number (last 4 digits)"}
BACKEND_DOCS = {"identity_card": "identity card", "income_certificate": "income certificate", "marksheet": "marksheet"}


def _alt(values):
    return "|".join(re.escape(v) for v in sorted(values, key=len, reverse=True))


FIELD_ALT, DOC_ALT = _alt(BACKEND_FIELDS.values()), _alt(BACKEND_DOCS.values())


def _kind(name: str) -> str:
    return "list" if name in LISTS else KINDS.get(name, "value")


def _slot(kind: str) -> str:
    return {"field": f"({FIELD_ALT})", "doc": f"({DOC_ALT})", "docs": f"((?:{DOC_ALT})(?:, (?:{DOC_ALT}))*)",
            "verdict": "(approve|reject|needs_human_review)"}.get(kind, "(.+?)")


def _entries():
    entries = []
    for key, template in EN.items():
        if not key.startswith("msg.") or key.startswith("msg.sep."):
            continue
        slots, pattern, last = [], "", 0
        for m in PLACEHOLDER.finditer(template):
            pattern += re.escape(template[last:m.start()]) + _slot(_kind(m.group(1)))
            slots.append(m.group(1))
            last = m.end()
        pattern += re.escape(template[last:])
        literal = re.sub(r"\(.*?\)", "", pattern)
        entries.append((len(literal), key, re.compile(f"^{pattern}$", re.IGNORECASE), slots))
    return [e[1:] for e in sorted(entries, key=lambda e: -e[0])]


ENTRIES = _entries()


def _slot_value(name: str, raw: str, d: dict[str, str]) -> str | None:
    kind = _kind(name)
    if kind == "field":
        field = next((f for f, label in BACKEND_FIELDS.items() if label.lower() == raw.lower()), None)
        return d.get(f"field.{field}.long") if field else None
    if kind == "doc":
        doc = next((k for k, label in BACKEND_DOCS.items() if label == raw.lower()), None)
        return d.get(f"doc.{doc}") if doc else None
    if kind == "docs":
        parts = [_slot_value("doc", p, d) for p in raw.split(", ")]
        return None if None in parts else d.get("msg.sep.comma", ", ").join(parts)
    if kind == "scheme":
        key = next((k for k, v in EN.items() if k.startswith("scheme.") and k.endswith(".name") and v.lower() == raw.lower()), None)
        return d.get(key) if key else None
    if kind == "verdict":
        return d.get(f"verdict.{raw.lower()}")
    if kind == "msg":
        return translate(raw, d)
    if kind == "list":
        parts = [translate(p, d) for p in raw.split(LISTS[name])]
        return None if None in parts else "; ".join(parts) if LISTS[name] == "; " else ", ".join(parts)
    return raw


def translate(text: str, d: dict[str, str]) -> str | None:
    """The sentence in d's language, or None when it cannot be fully translated."""
    for key, regex, slots in ENTRIES:
        m = regex.match(text.strip())
        if not m:
            continue
        if key not in d:
            return None
        values = [_slot_value(name, m.group(i + 1), d) for i, name in enumerate(slots)]
        if None in values:
            continue
        out = d[key]
        for name, value in zip(slots, values):
            out = out.replace("{" + name + "}", value)
        return out
    return None


def test_catalogue_translates_a_known_reason():
    reason = ("Not eligible for State Student Scholarship: marks percentage 52% is below the minimum of 60%. "
              "Passed: annual income ₹2,10,000 is within the limit of ₹3,00,000.")
    hi = translate(reason, DICTS["hi"])
    assert hi == ("राज्य छात्र छात्रवृत्ति के लिए पात्र नहीं: अंक प्रतिशत 52%, न्यूनतम 60% से कम। "
                  "पूरी हुई शर्तें: वार्षिक आय ₹2,10,000, सीमा ₹3,00,000 के भीतर।")
    assert "52%" in translate(reason, DICTS["mr"]) and "₹3,00,000" in translate(reason, DICTS["mr"])
    assert translate("A sentence the catalogue does not know.", DICTS["hi"]) is None


def _collect_backend_messages(client) -> set[str]:
    messages: set[str] = set()
    schemes = [s["id"] for s in client.get("/api/schemes").json()]
    for seed in SEED_PROFILES:
        profile = client.get(f"/api/profiles/{seed.id}").json()
        for doc in profile["documents"]:
            for fact in doc["facts"]:
                messages.update(fact["flag_reasons"])
        for scheme_id in schemes:
            decision = client.post(f"/api/profiles/{seed.id}/applications", json={"scheme_id": scheme_id}).json()
            if "reason" not in decision:
                messages.add(decision["detail"])  # e.g. already awaiting an officer
                continue
            messages.add(decision["reason"])
            messages.update(o["message"] for o in decision["rule_outcomes"])
            messages.update(o["requirement"] for o in decision["rule_outcomes"] if o.get("requirement"))
            messages.update(r["message"] for r in decision["review_reasons"])
            messages.update(p["reason"] for p in decision["possible_schemes"])
    return messages


def test_every_backend_sentence_a_citizen_sees_translates(seeded_client, upload_client):
    messages = _collect_backend_messages(seeded_client)

    # Officer decisions: approval with a note, rejection, override; then the citizen's 409s.
    queue = {r["profile_id"]: r["application_id"] for r in seeded_client.get("/api/officer/queue").json()
             if r["scheme_id"] == "state_student_scholarship"}
    officer = {"officer": "Demo Officer"}
    for profile, body in [
        ("seed-approve", {"action": "approve", "reason": "Checked the originals", **officer}),
        ("seed-reject-income", {"action": "reject", "reason": "Income certificate confirmed", **officer}),
        ("seed-below-marks", {"action": "override", "verdict": "approve", "reason": "Exam board correction", **officer}),
    ]:
        decision = seeded_client.post(f"/api/officer/cases/{queue[profile]}/decision", json=body).json()
        messages.add(decision["reason"])
    refused = seeded_client.post("/api/profiles/seed-approve/applications", json={"scheme_id": "state_student_scholarship"})
    messages.add(refused.json()["detail"])

    # Upload refusals a citizen can trigger.
    messages.add(upload_client.post("/api/profiles/p/documents", data={"document_type": "marksheet"},
                                    files={"file": ("a.gif", b"GIF89a....", "image/gif")}).json()["detail"])
    messages.add(upload_client.post("/api/profiles/p/documents", data={"document_type": "marksheet"},
                                    files={"file": ("a.png", b"\x89PNG\r\n\x1a\n" + b"0" * (3 * 1024 * 1024), "image/png")}).json()["detail"])

    assert len(messages) > 25
    for lang in LANGS:
        untranslated = sorted(m for m in messages if translate(m, DICTS[lang]) is None)
        assert untranslated == [], f"{lang}: no template for {untranslated}"
