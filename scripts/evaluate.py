"""Measure extraction and checks against ground truth, and against checking every field by hand.

    python scripts/evaluate.py                 # the 16 demo documents, from the committed real readings (no key)
    python scripts/evaluate.py --set eval      # the generated set (scripts/make_eval_set.py); needs GEMINI_API_KEY
    python scripts/evaluate.py --set eval --pause 6   # slower, for tight free-tier limits

Every document goes through the real pipeline in-process (upload -> image-quality check ->
model reading -> VerifyOnce's checks) on a scratch database. Each field is then compared
with the value a careful clerk types from the image (the case's manifest.json), and sorted:

* accepted, correct    - read correctly and passed the checks: nobody needs to look;
* flagged, correct     - read correctly but flagged: an officer looks needlessly;
* caught               - read wrongly or not at all, and flagged: an officer looks, as needed;
* silent error         - read wrongly but passed the checks: the dangerous case.

Comparison with manual work, measured in fields a person must look at: checking by hand
means every field of every document, again for every scheme applied to; with VerifyOnce
an officer looks only at flagged fields, once, and the checked profile is reused. Time
is not measured (no people were timed), so no time saving is claimed.

Model readings go through a cache of real runs (data/cache for the demo set,
data/eval-cache for the generated set), so a re-run costs no calls and a run stopped by a
rate limit resumes where it stopped. Results are written to docs/evaluation/<set>.json,
and docs/evaluation.md is rebuilt from every result file present.
"""

from __future__ import annotations

import argparse
import dataclasses
import json
import re
import sys
import tempfile
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from backend.config import DEFAULT_CACHE_DIR, REPO_ROOT, Settings  # noqa: E402
from backend.verification import CROSS_DOCUMENT  # noqa: E402

SETS = {
    "demo": {"folder": REPO_ROOT / "data" / "documents", "cache": DEFAULT_CACHE_DIR,
             "title": "The 16 demo documents (5 applicants and a prompt-injection marksheet)"},
    "eval": {"folder": REPO_ROOT / "data" / "eval", "cache": REPO_ROOT / "data" / "eval-cache",
             "title": "The generated evaluation set (scripts/make_eval_set.py)"},
}
RESULTS_DIR = REPO_ROOT / "docs" / "evaluation"
REPORT = REPO_ROOT / "docs" / "evaluation.md"
CATEGORIES = ("accepted_correct", "flagged_correct", "caught", "silent_error")
OFFICER_PIN = "evaluation-run"  # a throwaway PIN for the scratch, in-process server only


# --- Scoring ----------------------------------------------------------------------------


def _name(text: str) -> str:
    return " ".join(re.sub(r"[^a-z ]", " ", text.casefold()).split())


def same_value(field: str, expected: Any, read: Any) -> bool:
    """Whether a reading matches the manual reference value."""
    if read is None or read == "":
        return False
    if field == "name":
        return _name(str(expected)) == _name(str(read))
    if field in ("annual_income_inr", "marks_percent"):
        try:
            return abs(float(expected) - float(read)) < 0.01
        except (TypeError, ValueError):
            return False
    if field == "state":
        return str(expected).casefold().strip() == str(read).casefold().strip()
    return str(expected).strip() == str(read).strip()


def classify(correct: bool, checked: bool) -> str:
    if correct:
        return "accepted_correct" if checked else "flagged_correct"
    return "silent_error" if checked else "caught"


def score(cases: list[dict[str, Any]], schemes: int) -> dict[str, Any]:
    """Totals overall, per document condition and per field, from per-field rows."""
    rows = [r for c in cases for r in c["fields"]]

    def tally(selected: list[dict[str, Any]]) -> dict[str, Any]:
        counts = {k: sum(1 for r in selected if r["category"] == k) for k in CATEGORIES}
        n = len(selected)
        correct = counts["accepted_correct"] + counts["flagged_correct"]
        flagged = counts["flagged_correct"] + counts["caught"]
        return {"fields": n, **counts, "read_correctly": correct, "flagged": flagged,
                "read_accuracy": round(correct / n, 4) if n else None}

    by_condition = {}
    for cond in sorted({r["condition"] for r in rows}):
        by_condition[cond] = tally([r for r in rows if r["condition"] == cond])
    by_field = {f: tally([r for r in rows if r["field"] == f]) for f in sorted({r["field"] for r in rows})}
    overall = tally(rows)
    typo_cases = [c for c in cases if c.get("typo")]
    conflicts = {"cases_with_planted_typo": len(typo_cases),
                 "conflict_flagged": sum(1 for c in typo_cases if c["typo_conflict_flagged"])}
    manual_fields = overall["fields"] * schemes
    workload = {
        "schemes": schemes,
        "manual_fields_per_scheme": overall["fields"],
        "manual_fields_all_schemes": manual_fields,
        "verifyonce_fields_to_review": overall["flagged"],
        "share_of_manual": round(overall["flagged"] / manual_fields, 4) if manual_fields else None,
    }
    return {"overall": overall, "by_condition": by_condition, "by_field": by_field,
            "conflicts": conflicts, "workload": workload}


# --- Running the pipeline -------------------------------------------------------------------


def load_cases(folder: Path) -> list[dict[str, Any]]:
    cases = []
    for manifest in sorted(folder.glob("*/manifest.json")):
        data = json.loads(manifest.read_text(encoding="utf-8"))
        cases.append({"folder": manifest.parent, **data})
    return cases


def run(set_name: str, *, pause: float, settings: Settings | None = None, folder: Path | None = None,
        cache_dir: Path | None = None) -> dict[str, Any]:
    from fastapi.testclient import TestClient  # noqa: PLC0415

    from backend.app import create_app  # noqa: PLC0415

    spec = SETS[set_name]
    folder = folder or spec["folder"]
    cases = load_cases(folder)
    if not cases:
        raise SystemExit(f"No cases in {folder}. For the generated set run: python scripts/make_eval_set.py")
    base = settings or Settings.from_env()
    calls = {"live": 0, "cache": 0, "failed": 0}
    results = []
    with tempfile.TemporaryDirectory() as tmp:
        run_settings = dataclasses.replace(
            base, database_url=f"sqlite:///{Path(tmp, 'evaluation.db').as_posix()}",
            uploads_dir=Path(tmp, "uploads"), cache_dir=cache_dir or spec["cache"], extraction_use_cache=True,
            demo_pin=OFFICER_PIN, public_demo=False, uploads_per_minute=100_000)
        with TestClient(create_app(run_settings), headers={"X-Demo-Pin": OFFICER_PIN}) as client:
            extractor = client.app.state.extractor
            uncached = [(c, d) for c in cases for d in c["documents"]
                        if not extractor.is_cached((c["folder"] / d["file"]).read_bytes(), d["document_type"])]
            if uncached and not run_settings.provider_key_set:
                raise SystemExit(
                    f"{len(uncached)} of {sum(len(c['documents']) for c in cases)} documents have no cached reading, "
                    f"and {run_settings.provider_key_name} is not set. Add a free key to .env (see the README), "
                    "then run this again. Readings are cached, so a later run resumes.")
            model = f"{run_settings.extraction_provider} / {run_settings.provider_model}"
            schemes = len(client.get("/api/schemes").json())  # a citizen may apply to every one
            for case in cases:
                profile = f"evaluation-{case['case']}"
                for doc in case["documents"]:
                    path = case["folder"] / doc["file"]
                    response = client.post(f"/api/profiles/{profile}/documents", data={"document_type": doc["document_type"]},
                                           files={"file": (path.name, path.read_bytes(),
                                                           "image/jpeg" if path.suffix == ".jpg" else "image/png")})
                    response.raise_for_status()
                    extraction = response.json()["extraction"]
                    source = extraction["extraction_source"]
                    if extraction["status"] != "ok":
                        calls["failed"] += 1
                    elif source == "live":
                        calls["live"] += 1
                        time.sleep(pause)  # free-tier rate limits
                    else:
                        calls["cache"] += 1
                    if extraction.get("model"):
                        model = f"{extraction['provider']} / {extraction['model']}"
                facts = {(d["document_type"], f["field"]): f
                         for d in client.get(f"/api/profiles/{profile}").json()["documents"] for f in d["facts"]}
                rows, name_flagged = [], False
                for doc in case["documents"]:
                    condition = doc.get("condition") or doc.get("quality") or "clean"
                    for field, expected in doc["expected"].items():
                        fact = facts[(doc["document_type"], field)]
                        checked = fact["verification_status"] == "verified"
                        correct = same_value(field, expected, fact["value"])
                        rows.append({"document_type": doc["document_type"], "field": field, "condition": condition,
                                     "expected": expected, "read": fact["value"], "confidence": fact["confidence"],
                                     "checked": checked, "correct": correct, "category": classify(correct, checked),
                                     "flag_reasons": fact["flag_reasons"]})
                        if field == "name" and any(c["kind"] == CROSS_DOCUMENT and not c["passed"]
                                                   for c in fact["checks"] or []):
                            name_flagged = True
                typo = bool(case.get("name_typo_on_income_certificate"))
                results.append({"case": case["case"], "typo": typo, "typo_conflict_flagged": typo and name_flagged,
                                "fields": rows})
    return {
        "set": set_name,
        "title": spec["title"],
        "run_at": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        "model": model,
        "confidence_cutoff": run_settings.confidence_cutoff,
        "documents": sum(len(c["documents"]) for c in cases),
        "applicants": len(cases),
        "readings": calls,
        **score(results, schemes),
        "cases": results,
    }


# --- Report ---------------------------------------------------------------------------------


def _pct(part: int, whole: int) -> str:
    return f"{100 * part / whole:.1f}%" if whole else "-"


def render_report(results: list[dict[str, Any]]) -> str:
    lines = [
        "# Evaluation: extraction and checks against ground truth",
        "",
        "Generated by `scripts/evaluate.py` from the result files in `docs/evaluation/`. Do not edit by hand.",
        "",
        "Each document goes through the real pipeline (image-quality check, model reading, VerifyOnce's checks).",
        "Each field is compared with the value a careful clerk types from the image, and sorted:",
        "",
        "| Outcome | Meaning |",
        "|---|---|",
        "| Accepted, correct | Read correctly and passed the checks: nobody needs to look. |",
        "| Flagged, correct | Read correctly but flagged: an officer looks needlessly. |",
        "| Caught | Read wrongly or not at all, and flagged: an officer looks, as needed. |",
        "| **Silent error** | Read wrongly but passed the checks. The case that matters most. |",
        "",
        "\"Passed the checks\" means VerifyOnce's own checks. No document is confirmed with its issuing authority.",
        "",
    ]
    if not any(r["set"] == "eval" for r in results):
        lines += ["> **The generated set has not been run yet.** It needs a model key: `python scripts/make_eval_set.py`,",
                  "> then `python scripts/evaluate.py --set eval` with `GEMINI_API_KEY` set (free tier; about 60 calls).", ""]
    for r in sorted(results, key=lambda x: x["set"]):
        o, w, c = r["overall"], r["workload"], r["conflicts"]
        lines += [
            f"## {r['title']}",
            "",
            f"Run {r['run_at']} with {r['model']}, confidence cutoff {r['confidence_cutoff']}. "
            f"{r['documents']} documents, {o['fields']} fields. "
            f"Readings: {r['readings']['live']} live, {r['readings']['cache']} from the cache of real runs, "
            f"{r['readings']['failed']} failed.",
            "",
            "| | Fields | Share |",
            "|---|---:|---:|",
            f"| Read correctly | {o['read_correctly']} | {_pct(o['read_correctly'], o['fields'])} |",
            f"| Accepted, correct | {o['accepted_correct']} | {_pct(o['accepted_correct'], o['fields'])} |",
            f"| Flagged, correct | {o['flagged_correct']} | {_pct(o['flagged_correct'], o['fields'])} |",
            f"| Caught | {o['caught']} | {_pct(o['caught'], o['fields'])} |",
            f"| **Silent errors** | **{o['silent_error']}** | **{_pct(o['silent_error'], o['fields'])}** |",
            "",
            "By capture condition:",
            "",
            "| Condition | Fields | Read correctly | Flagged | Caught | Silent errors |",
            "|---|---:|---:|---:|---:|---:|",
        ]
        for cond, t in r["by_condition"].items():
            lines.append(f"| {cond} | {t['fields']} | {t['read_correctly']} ({_pct(t['read_correctly'], t['fields'])}) | "
                         f"{t['flagged']} | {t['caught']} | {t['silent_error']} |")
        lines += ["", "By field:", "", "| Field | Fields | Read correctly | Silent errors |", "|---|---:|---:|---:|"]
        for field, t in r["by_field"].items():
            lines.append(f"| {field} | {t['fields']} | {t['read_correctly']} ({_pct(t['read_correctly'], t['fields'])}) | "
                         f"{t['silent_error']} |")
        if c["cases_with_planted_typo"]:
            lines += ["", f"Planted name typos (one letter, on the income certificate): {c['conflict_flagged']} of "
                          f"{c['cases_with_planted_typo']} flagged as a conflict between documents."]
        lines += [
            "",
            "**Compared with checking by hand** (fields a person must look at):",
            "",
            "| | Fields to look at |",
            "|---|---:|",
            f"| By hand, one scheme | {w['manual_fields_per_scheme']} (every field) |",
            f"| By hand, all {w['schemes']} schemes | {w['manual_fields_all_schemes']} (every field, again per scheme) |",
            f"| VerifyOnce, all {w['schemes']} schemes | {w['verifyonce_fields_to_review']} (flagged fields, once) |",
            "",
            "Field counts only: no people were timed, so no time saving is claimed. The manual reference values are",
            "correct by construction; real clerks also make typing errors, which this does not measure.",
            "",
        ]
        errors = [(case["case"], f) for case in r["cases"] for f in case["fields"] if f["category"] == "silent_error"]
        if errors:
            lines += ["Every silent error:", "", "| Case | Document | Field | Expected | Read | Confidence |",
                      "|---|---|---|---|---|---:|"]
            lines += [f"| {case} | {f['document_type']} | {f['field']} | {f['expected']} | {f['read']} | {f['confidence']:.2f} |"
                      for case, f in errors]
            lines.append("")
    lines += [
        "## Limits",
        "",
        "- Synthetic documents only, rendered by this project. Real phone photos and real certificates will differ.",
        "- The thresholds (confidence cutoff, image quality) were tuned on synthetic images.",
        "- One model and one run per document; model output can vary between runs.",
        "",
    ]
    return "\n".join(lines)


def write_outputs(result: dict[str, Any], results_dir: Path = RESULTS_DIR, report: Path = REPORT) -> None:
    results_dir.mkdir(parents=True, exist_ok=True)
    (results_dir / f"{result['set']}.json").write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n",
                                                       encoding="utf-8")
    all_results = [json.loads(p.read_text(encoding="utf-8")) for p in sorted(results_dir.glob("*.json"))]
    report.write_text(render_report(all_results), encoding="utf-8")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--set", choices=sorted(SETS), default="demo")
    parser.add_argument("--pause", type=float, default=4.5, help="seconds between live model calls (free tier)")
    args = parser.parse_args(argv)
    result = run(args.set, pause=args.pause)
    write_outputs(result)
    o = result["overall"]
    print(f"{result['title']}: {o['fields']} fields, {o['read_correctly']} read correctly, "
          f"{o['caught']} caught, {o['silent_error']} silent errors, {o['flagged']} flagged for an officer.")
    print(f"Wrote {RESULTS_DIR.relative_to(REPO_ROOT) / (args.set + '.json')} and {REPORT.relative_to(REPO_ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
