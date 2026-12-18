"""The evaluation scripts: scoring, the generated set, and a real run over the cached demo readings."""

from __future__ import annotations

import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

import evaluate  # noqa: E402
import make_eval_set  # noqa: E402


def test_values_are_compared_the_way_a_clerk_would():
    assert evaluate.same_value("name", "Ravi K. Patil", "RAVI K PATIL")
    assert not evaluate.same_value("name", "Priya Iyengam", "Priya Iyengar")
    assert evaluate.same_value("annual_income_inr", 240000, 240000.0)
    assert evaluate.same_value("marks_percent", 78.5, "78.5")
    assert not evaluate.same_value("marks_percent", 78.5, 87.5)
    assert evaluate.same_value("state", "Tamil Nadu", "tamil nadu")
    assert not evaluate.same_value("date_of_birth", "2006-03-14", None)


def test_a_wrong_reading_that_passed_the_checks_is_a_silent_error():
    assert evaluate.classify(correct=True, checked=True) == "accepted_correct"
    assert evaluate.classify(correct=True, checked=False) == "flagged_correct"
    assert evaluate.classify(correct=False, checked=False) == "caught"
    assert evaluate.classify(correct=False, checked=True) == "silent_error"


def test_workload_counts_every_field_per_scheme_by_hand_and_flagged_fields_once_with_verifyonce():
    rows = [{"field": "name", "condition": "clean", "category": c}
            for c in ("accepted_correct", "accepted_correct", "flagged_correct", "caught", "silent_error")]
    s = evaluate.score([{"case": "a", "typo": False, "typo_conflict_flagged": False, "fields": rows}], schemes=3)
    assert s["overall"]["read_correctly"] == 3 and s["overall"]["flagged"] == 2
    assert s["workload"] == {"schemes": 3, "manual_fields_per_scheme": 5, "manual_fields_all_schemes": 15,
                             "verifyonce_fields_to_review": 2, "share_of_manual": round(2 / 15, 4)}


def test_the_generated_set_has_ground_truth_every_condition_and_planted_typos(tmp_path):
    make_eval_set.generate(tmp_path, applicants=8)
    manifests = [json.loads(p.read_text(encoding="utf-8")) for p in sorted(tmp_path.glob("*/manifest.json"))]
    assert len(manifests) == 8
    docs = [d for m in manifests for d in m["documents"]]
    assert len(docs) == 24 and all((tmp_path / m["case"] / d["file"]).is_file() for m in manifests for d in m["documents"])
    assert {d["condition"] for d in docs} == set(make_eval_set.CONDITIONS)
    for kind in ("identity_card", "income_certificate", "marksheet"):
        assert len({d["condition"] for d in docs if d["document_type"] == kind}) >= 3
    typo = next(m for m in manifests if m["name_typo_on_income_certificate"])
    names = {d["document_type"]: d["expected"]["name"] for d in typo["documents"]}
    assert names["income_certificate"] != names["identity_card"]
    assert all("SYNTHETIC" in m["watermark"] for m in manifests)
    again = tmp_path / "again"
    make_eval_set.generate(again, applicants=8)
    assert (again / "eval-03" / "manifest.json").read_text() == (tmp_path / "eval-03" / "manifest.json").read_text()


def test_the_demo_set_runs_through_the_real_pipeline_from_cached_readings(tmp_path):
    from backend.config import Settings

    result = evaluate.run("demo", pause=0, settings=Settings(database_url="sqlite://", cache_dir=evaluate.SETS["demo"]["cache"]))
    if result["readings"]["cache"] < result["documents"]:
        pytest.skip("not every demo document has a cached reading")
    o = result["overall"]
    assert o["fields"] == 53 and o["read_correctly"] == 52 and o["silent_error"] == 0
    assert result["workload"]["manual_fields_all_schemes"] == 53 * result["workload"]["schemes"]
    evaluate.write_outputs(result, results_dir=tmp_path / "results", report=tmp_path / "evaluation.md")
    report = (tmp_path / "evaluation.md").read_text(encoding="utf-8")
    assert "Silent errors" in report and "no time saving is claimed" in report
    assert "has not been run yet" in report


def test_the_generated_set_refuses_to_run_without_readings_or_a_key(tmp_path, monkeypatch):
    from backend.config import Settings

    make_eval_set.generate(tmp_path / "set", applicants=1)
    settings = Settings(database_url="sqlite://", gemini_api_key=None, cache_dir=tmp_path / "empty-cache")
    with pytest.raises(SystemExit, match="no cached reading"):
        evaluate.run("eval", pause=0, settings=settings, folder=tmp_path / "set", cache_dir=tmp_path / "empty-cache")
