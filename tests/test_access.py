"""Who may read what (backend.auth), and the original images kept for officers (backend.storage).

From the judges' feedback: reads of profiles and cases were unauthenticated, the officer PIN
was the only gate and only for actions, and uploaded originals were discarded.
"""

from __future__ import annotations

import dataclasses
import sys

import pytest
from fastapi.testclient import TestClient

from backend import auth
from backend.app import create_app
from backend.config import REPO_ROOT
from backend.seed import SCHOLARSHIP, seed_database
from conftest import TEST_OFFICER_PIN, manifest_doc, upload

sys.path.insert(0, str(REPO_ROOT / "scripts"))

SAMPLE_PATH, SAMPLE_DOC = manifest_doc("seed-approve", "marksheet")


@pytest.fixture
def anonymous(settings, fake_gemini):
    """A visitor with no token and no officer session, on an app that reads with a fake model."""
    from backend.extraction import Extractor, GeminiProvider
    from conftest import faithful_reply, sha256_of

    fake_gemini.replies[sha256_of(SAMPLE_PATH)] = faithful_reply(SAMPLE_DOC)
    provider = GeminiProvider(api_key="test-key", model="gemini-test", client=fake_gemini)
    extractor = Extractor(provider, cache_dir=settings.cache_dir, sleep=lambda _s: None)
    with TestClient(create_app(settings, extractor=extractor)) as client:
        with client.app.state.session_factory() as session:
            seed_database(session)
            session.commit()
        yield client


def sign_in(client: TestClient, name: str = "Asha Rao", pin: str = TEST_OFFICER_PIN):
    return client.post("/api/officer/session", json={"name": name, "pin": pin})


# --- Citizens: a visitor's profile is private -----------------------------------------------


def test_a_new_profile_is_private_to_the_token_it_was_created_with(anonymous):
    created = upload(anonymous, "my-profile", SAMPLE_PATH, "marksheet")
    assert created.status_code == 201
    token = created.json()["profile_token"]
    assert token and len(token) >= 24

    assert anonymous.get("/api/profiles/my-profile").status_code == 404  # no token: not found
    assert anonymous.get("/api/profiles/my-profile", headers={"X-Profile-Token": "wrong"}).status_code == 404
    mine = {"X-Profile-Token": token}
    profile = anonymous.get("/api/profiles/my-profile", headers=mine)
    assert profile.status_code == 200 and profile.json()["demo"] is False
    assert anonymous.get("/api/profiles/my-profile/applications", headers=mine).json() == []

    # The token is returned once: a later upload to the same profile does not repeat it.
    again = anonymous.post("/api/profiles/my-profile/documents", headers=mine, data={"document_type": "marksheet"},
                           files={"file": (SAMPLE_PATH.name, SAMPLE_PATH.read_bytes(), "image/png")})
    assert again.status_code == 201 and again.json()["profile_token"] is None

    # Someone else cannot read it, apply on it, or add documents to it.
    assert anonymous.post("/api/profiles/my-profile/applications", json={"scheme_id": SCHOLARSHIP}).status_code == 404
    taken = upload(anonymous, "my-profile", SAMPLE_PATH, "marksheet")
    assert taken.status_code == 403 and "already taken" in taken.json()["detail"]
    applied = anonymous.post("/api/profiles/my-profile/applications", headers=mine, json={"scheme_id": SCHOLARSHIP})
    assert applied.status_code == 201
    app_id = applied.json()["application_id"]
    assert anonymous.get(f"/api/applications/{app_id}/audit").status_code == 404
    assert anonymous.get(f"/api/applications/{app_id}").status_code == 404
    assert anonymous.get(f"/api/applications/{app_id}/audit", headers=mine).status_code == 200


def test_the_server_keeps_only_a_hash_of_the_profile_token(anonymous):
    token = upload(anonymous, "hashed", SAMPLE_PATH, "marksheet").json()["profile_token"]
    from backend.models import Profile

    with anonymous.app.state.session_factory() as session:
        stored = session.get(Profile, "hashed").access_hash
    assert stored == auth.hash_token(token) and token not in stored


def test_visitors_list_only_the_public_demo_applicants(anonymous):
    upload(anonymous, "private-one", SAMPLE_PATH, "marksheet")
    listed = {p["profile_id"]: p["demo"] for p in anonymous.get("/api/profiles").json()}
    assert "private-one" not in listed
    assert listed and all(listed.values())  # every listed profile is a demo applicant
    assert anonymous.get("/api/profiles/seed-below-marks").status_code == 200  # demo applicants are public

    assert sign_in(anonymous).status_code == 200
    everyone = {p["profile_id"] for p in anonymous.get("/api/profiles").json()}
    assert "private-one" in everyone  # an officer sees every profile
    assert anonymous.get("/api/profiles/private-one").status_code == 200


# --- Officers sign in ----------------------------------------------------------------------


def test_officer_reads_need_a_signed_in_officer(anonymous):
    app_id = anonymous.post("/api/profiles/seed-name-mismatch/applications",
                            json={"scheme_id": SCHOLARSHIP}).json()["application_id"]
    for path in ("/api/officer/queue", f"/api/officer/cases/{app_id}", "/officer/queue"):
        assert anonymous.get(path).status_code == 401, path
    assert anonymous.get("/api/officer/session").json() == {"officer": None}

    wrong = sign_in(anonymous, pin="not-it")
    assert wrong.status_code == 403 and "not correct" in wrong.json()["detail"]
    assert sign_in(anonymous, name="   ").status_code == 422

    ok = sign_in(anonymous)
    assert ok.status_code == 200 and ok.json()["officer"] == "Asha Rao"
    cookie = ok.headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=strict" in cookie
    assert anonymous.get("/api/officer/session").json() == {"officer": "Asha Rao"}
    assert anonymous.get("/api/officer/queue").status_code == 200
    assert anonymous.get(f"/api/officer/cases/{app_id}").status_code == 200

    anonymous.delete("/api/officer/session")
    anonymous.cookies.clear()
    assert anonymous.get("/api/officer/queue").status_code == 401


def test_a_bearer_token_works_for_api_clients(anonymous):
    token = sign_in(anonymous).json()["token"]
    anonymous.cookies.clear()
    assert anonymous.get("/api/officer/queue", headers={"Authorization": f"Bearer {token}"}).status_code == 200
    assert anonymous.get("/api/officer/queue", headers={"Authorization": f"Bearer {token}x"}).status_code == 401


def test_the_signed_in_officer_is_recorded_whatever_name_the_request_claims(anonymous):
    app_id = anonymous.post("/api/profiles/seed-name-mismatch/applications",
                            json={"scheme_id": SCHOLARSHIP}).json()["application_id"]
    sign_in(anonymous, name="Asha Rao")
    response = anonymous.post(f"/api/officer/cases/{app_id}/decision",
                              json={"action": "reject", "reason": "Name mismatch not resolved", "officer": "Someone Else"})
    assert response.status_code == 201
    assert response.json()["decided_by"] == "officer:Asha Rao"


def test_no_officer_pin_means_no_officer_sign_in(settings):
    with TestClient(create_app(dataclasses.replace(settings, demo_pin=None))) as client:
        refused = sign_in(client)
        assert refused.status_code == 403 and "turned off" in refused.json()["detail"]
        assert client.get("/api/officer/queue").status_code == 403
        assert client.get("/api/status").json()["officer_sign_in"] is False


def test_wrong_officer_pins_are_rate_limited(settings):
    with TestClient(create_app(dataclasses.replace(settings, pin_attempts_per_minute=3))) as client:
        for _ in range(3):
            assert sign_in(client, pin="guess").status_code == 403
        assert sign_in(client).status_code == 429  # even the right PIN waits


def test_session_tokens_are_signed_and_expire():
    token = auth.sign_session("secret", "Asha Rao", now=1000, seconds=60)
    assert auth.read_session("secret", token, now=1030) == "Asha Rao"
    assert auth.read_session("secret", token, now=1061) is None  # expired
    assert auth.read_session("other-secret", token, now=1030) is None  # wrong key
    _body, mac = token.split(".")
    other_body = auth.sign_session("secret", "Someone Else", now=1000, seconds=60).split(".")[0]
    assert auth.read_session("secret", f"{other_body}.{mac}", now=1030) is None  # changed name, old signature
    assert auth.read_session("secret", "garbage", now=1030) is None


# --- Original images are kept for officers --------------------------------------------------


def test_uploaded_originals_are_kept_and_shown_only_to_who_may_read_the_profile(anonymous, settings):
    created = upload(anonymous, "with-image", SAMPLE_PATH, "marksheet").json()
    token = created["profile_token"]
    url = created["image_url"]
    assert url == f"/api/documents/{created['document_id']}/image"
    stored = list(settings.uploads_dir.glob("*.png"))
    assert len(stored) == 1 and stored[0].read_bytes() == SAMPLE_PATH.read_bytes()

    assert anonymous.get(url).status_code == 404  # not the owner
    mine = anonymous.get(url, headers={"X-Profile-Token": token})
    assert mine.status_code == 200 and mine.content == SAMPLE_PATH.read_bytes()
    assert mine.headers["content-type"] == "image/png" and "no-store" in mine.headers["cache-control"]
    sign_in(anonymous)
    assert anonymous.get(url).status_code == 200  # an officer may look at the source


def test_officers_see_the_source_image_of_every_demo_document(anonymous):
    app_id = anonymous.post("/api/profiles/seed-name-mismatch/applications",
                            json={"scheme_id": SCHOLARSHIP}).json()["application_id"]
    sign_in(anonymous)
    case = anonymous.get(f"/api/officer/cases/{app_id}").json()
    assert {d["document_type"] for d in case["documents"]} == {"identity_card", "income_certificate", "marksheet"}
    for doc in case["documents"]:
        assert doc["image_url"], doc["document_type"]
        image = anonymous.get(doc["image_url"])
        expected = (REPO_ROOT / "data" / "documents" / "seed-name-mismatch" / doc["filename"]).read_bytes()
        assert image.status_code == 200 and image.content == expected


# --- Honest wording: no issuing authority is connected ----------------------------------------


def test_every_document_says_it_is_not_confirmed_with_the_issuer(anonymous):
    profile = anonymous.get("/api/profiles/seed-approve").json()
    for doc in profile["documents"]:
        assert doc["issuer_check"]["status"] == "not_connected"
        assert "Not confirmed with the issuing authority" in doc["issuer_check"]["message"]


# --- serve.py makes a PIN when none is set --------------------------------------------------


def test_serve_makes_an_officer_pin_only_when_none_is_set(monkeypatch):
    import serve

    monkeypatch.setattr("backend.config.load_env_file", lambda *a, **k: None)
    monkeypatch.delenv("DEMO_PIN", raising=False)
    monkeypatch.setenv("OFFICER_PIN", "")  # restored (removed) after the test, whatever the code sets
    pin = serve.officer_pin_for_run()
    assert pin and len(pin) == 8
    import os

    assert os.environ["OFFICER_PIN"] == pin
    monkeypatch.setenv("OFFICER_PIN", "chosen-pin")
    assert serve.officer_pin_for_run() is None
