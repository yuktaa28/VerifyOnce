"""Who may read what.

* **Officers** sign in with their name and the officer PIN (``OFFICER_PIN``, or the older
  ``DEMO_PIN``). The server answers with a signed, expiring session token, set as an
  HttpOnly cookie for the website and also returned for API clients (``Authorization:
  Bearer``). Every officer read (queue, case, audit history, document images) and every
  officer action needs a valid session. With no officer PIN configured, sign-in is off.
* **A citizen's own profile** is private. The first upload to a new profile creates it
  and returns a random profile token, once; the database keeps only its SHA-256. Reading
  the profile, its applications, its images or its history, uploading more documents and
  applying all need that token (``X-Profile-Token``) or an officer session.
* **Demo applicants** (the seeded, synthetic personas) have no token: they are public on
  purpose, so anyone can try the citizen flow with them. They are labelled as synthetic.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import secrets
import time
from typing import Any

OFFICER_COOKIE = "vo_officer"
PROFILE_TOKEN_HEADER = "X-Profile-Token"
SESSION_SECONDS = 8 * 60 * 60  # one working day
MAX_OFFICER_NAME = 100


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _unb64(text: str) -> bytes:
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))


def sign_session(secret: str, officer: str, *, now: float | None = None, seconds: int = SESSION_SECONDS) -> str:
    """A token naming the officer, valid for ``seconds``: base64(json).base64(hmac)."""
    payload = {"officer": officer, "exp": int((now if now is not None else time.time()) + seconds)}
    body = _b64(json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8"))
    mac = hmac.new(secret.encode("utf-8"), body.encode("ascii"), hashlib.sha256).digest()
    return f"{body}.{_b64(mac)}"


def read_session(secret: str, token: str | None, *, now: float | None = None) -> str | None:
    """The officer's name if the token is genuine and unexpired, else None."""
    if not token or token.count(".") != 1:
        return None
    body, mac = token.split(".")
    expected = hmac.new(secret.encode("utf-8"), body.encode("ascii"), hashlib.sha256).digest()
    try:
        if not hmac.compare_digest(_unb64(mac), expected):
            return None
        payload: dict[str, Any] = json.loads(_unb64(body))
    except (ValueError, json.JSONDecodeError):
        return None
    if not isinstance(payload, dict) or payload.get("exp", 0) < (now if now is not None else time.time()):
        return None
    officer = payload.get("officer")
    return officer if isinstance(officer, str) and officer.strip() else None


def clean_officer_name(name: str | None) -> str | None:
    name = " ".join((name or "").split())
    return name[:MAX_OFFICER_NAME] if name else None


def new_profile_token() -> str:
    return secrets.token_urlsafe(24)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def token_matches(stored_hash: str | None, given: str | None) -> bool:
    if not stored_hash or not given:
        return False
    return hmac.compare_digest(stored_hash, hash_token(given.strip()))
