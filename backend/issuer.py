"""Confirmation with the authority that issued a document: the step VerifyOnce does not do yet.

VerifyOnce's own checks (``backend.verification``) test whether a document is readable,
consistent with the citizen's other documents and plausible. They cannot tell whether an
authority really issued it. That needs the issuer, for example a DigiLocker or API Setu
lookup of the certificate, which this demo is not connected to.

Every document therefore reports ``issuer_check: not_connected``, and the website says so
next to every "checked" field. A real integration would implement ``IssuerCheck`` and
return ``confirmed`` or ``not_found`` per document; until then nothing claims it.
"""

from __future__ import annotations

from typing import Protocol

NOT_CONNECTED = {
    "status": "not_connected",
    "message": "Not confirmed with the issuing authority: this demo is not connected to any issuer.",
}


class IssuerCheck(Protocol):
    def check(self, document_type: str, sha256: str | None) -> dict[str, str]: ...


class NotConnected:
    """The default: no issuing authority is connected, and the result says exactly that."""

    def check(self, document_type: str, sha256: str | None) -> dict[str, str]:
        return dict(NOT_CONNECTED)
