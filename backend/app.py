"""FastAPI application factory.

One process serves both the API and the website:

* the API under ``/api/...`` (also at the original unprefixed paths, hidden from the
  schema, so the Streamlit fallback and existing clients keep working);
* the built website (``web/dist``) at ``/``.
"""

from __future__ import annotations

import logging
from collections.abc import Iterator
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Depends, FastAPI, File, Form, HTTPException, Query, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from backend import auth, officer, service
from backend.api_models import (
    ApplicationRequest,
    DecisionOut,
    EvidenceResolutionRequest,
    OfficerDecisionRequest,
    OfficerSignIn,
)
from backend.config import Settings
from backend.db import init_db, make_engine, make_session_factory, schema_problems
from backend.demo_assets import demo_documents
from backend.explanations import Explainer
from backend.extraction import DOCUMENT_SCHEMAS, Extractor, image_media_type
from backend.image_quality import MIN_CONTRAST, MIN_SHARPNESS
from backend.issuer import NotConnected
from backend.models import Application, AuditEvent, Document, Profile
from backend.schemes import load_schemes
from backend.storage import ImageStore
from backend.web_safety import (
    ALLOWED_UPLOAD_TYPES,
    MAX_REQUEST_BYTES,
    MAX_UPLOAD_BYTES,
    MAX_UPLOAD_MB,
    PIN_HEADER,
    RateLimiter,
    UploadRejected,
    check_upload,
    pin_matches,
)


class UTF8JSONResponse(JSONResponse):
    """Declare the charset so clients such as Windows PowerShell decode "₹" correctly."""

    media_type = "application/json; charset=utf-8"


def _document_status(facts: list[dict[str, Any]], extraction_ok: bool) -> str:
    if not extraction_ok:
        return "extraction_failed"
    return "flagged" if any(f["verification_status"] == "flagged" for f in facts) else "verified"


log = logging.getLogger("verifyonce.api")

DOCUMENT_LABELS = {"identity_card": "Identity card", "income_certificate": "Income certificate",
                   "marksheet": "Marksheet"}
RATE_LIMIT_MESSAGES = {
    "upload": "Too many uploads from your network. Wait {wait} seconds and try again.",
    "apply": "Too many applications from your network. Wait {wait} seconds and try again.",
    "pin": "Too many wrong PIN attempts. Wait {wait} seconds and try again.",
}
# The site loads only its own scripts and styles; nothing from other hosts.
WEBSITE_CSP = ("default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; "
               "script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; "
               "form-action 'self'; frame-ancestors 'none'")


def client_ip(request: Request) -> str:
    """The caller's address, used as the rate-limit key.

    uvicorn sets it. Behind a trusted proxy (TRUSTED_PROXIES, see web_safety.trusted_proxies)
    it is the visitor's address from X-Forwarded-For; from anywhere else, forwarded headers
    are ignored and it is the connecting address."""
    return request.client.host if request.client else "unknown"


def create_app(settings: Settings | None = None, *, extractor: Extractor | None = None,
               explainer: Explainer | None = None) -> FastAPI:
    settings = settings or Settings.from_env()
    engine = make_engine(settings.database_url)
    schemes = load_schemes(settings.schemes_dir)
    extractor = extractor or Extractor.from_settings(settings)
    explainer = explainer or Explainer.from_settings(settings)

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        init_db(engine)
        yield
        engine.dispose()

    app = FastAPI(
        title="VerifyOnce",
        version="0.2.0",
        description="Verify a citizen once, then check any scheme against deterministic rules.",
        lifespan=lifespan,
        default_response_class=UTF8JSONResponse,
    )
    app.state.settings = settings
    app.state.engine = engine
    app.state.session_factory = make_session_factory(engine)
    app.state.schemes = schemes
    app.state.extractor = extractor
    app.state.explainer = explainer
    app.state.images = ImageStore(settings.uploads_dir)
    app.state.issuer = NotConnected()
    app.state.limits = {
        "upload": RateLimiter(settings.uploads_per_minute),
        "apply": RateLimiter(settings.applications_per_minute),
        "pin": RateLimiter(settings.pin_attempts_per_minute),
    }

    @app.exception_handler(Exception)
    async def unexpected_error(request: Request, exc: Exception) -> UTF8JSONResponse:
        """Never send a stack trace to a client: log it here, return a plain message."""
        log.exception("Unexpected error on %s %s", request.method, request.url.path)
        return UTF8JSONResponse(status_code=500, content={
            "detail": "Something went wrong on the server. Details are in the API window's log."})

    @app.middleware("http")
    async def guard(request: Request, call_next):
        """Refuse oversized bodies before reading them, and add basic security headers."""
        length = request.headers.get("content-length", "")
        if request.method == "POST" and length.isdigit() and int(length) > MAX_REQUEST_BYTES:
            return UTF8JSONResponse(status_code=413, content={
                "detail": f"The file is larger than {MAX_UPLOAD_MB} MB. "
                          f"Upload a PNG or JPG image under {MAX_UPLOAD_MB} MB."})
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("Referrer-Policy", "same-origin")
        response.headers.setdefault("X-Frame-Options", "DENY")
        return response

    if settings.cors_origins:
        # Off by default: the website is served from the API's own origin and needs no CORS.
        app.add_middleware(CORSMiddleware, allow_origins=list(settings.cors_origins),
                           allow_methods=["GET", "POST", "DELETE"], allow_credentials=True,
                           allow_headers=["Content-Type", "Authorization", PIN_HEADER, auth.PROFILE_TOKEN_HEADER])

    def get_session(request: Request) -> Iterator[Session]:
        with request.app.state.session_factory() as session:
            yield session

    # --- Safety dependencies -------------------------------------------------------------

    def _too_many(bucket: str, wait: int) -> HTTPException:
        return HTTPException(429, RATE_LIMIT_MESSAGES[bucket].format(wait=wait), headers={"Retry-After": str(wait)})

    def rate_limited(bucket: str):
        def dependency(request: Request) -> None:
            wait = request.app.state.limits[bucket].hit(client_ip(request))
            if wait is not None:
                raise _too_many(bucket, wait)
        return Depends(dependency)

    def pin_given_and_correct(request: Request) -> bool | None:
        """None if no PIN was sent, else whether it matches. Wrong guesses are rate-limited."""
        given = request.headers.get(PIN_HEADER)
        if not given:
            return None
        limiter: RateLimiter = request.app.state.limits["pin"]
        ip = client_ip(request)
        wait = limiter.blocked(ip)
        if wait is not None:
            raise _too_many("pin", wait)
        if pin_matches(settings.demo_pin, given):
            return True
        limiter.hit(ip)
        return False

    def session_officer(request: Request) -> str | None:
        """The signed-in officer's name (session cookie or bearer token), else None."""
        token = request.cookies.get(auth.OFFICER_COOKIE)
        header = request.headers.get("Authorization", "")
        if header.lower().startswith("bearer "):
            token = header[7:].strip()
        return auth.read_session(settings.session_secret, token)

    def is_officer(request: Request) -> bool:
        """A signed-in officer, or an API client sending the correct officer PIN."""
        return bool(session_officer(request)) or (bool(settings.demo_pin) and pin_given_and_correct(request) is True)

    def require_officer(request: Request) -> str:
        """Every officer read and action needs a signed-in officer.

        Returns the officer's name. API clients without a session may instead send the
        officer PIN with each request (X-Demo-Pin); the name then comes from the request
        body, and "" is returned.
        """
        name = session_officer(request)
        if name:
            return name
        if not settings.demo_pin:
            raise HTTPException(403, "Officer sign-in is turned off: no officer PIN is set on this server.")
        ok = pin_given_and_correct(request)
        if ok:
            return ""
        if ok is False:
            raise HTTPException(403, "That officer PIN is not correct.")
        raise HTTPException(401, "Sign in as an officer to see this.")

    def can_read_profile(request: Request, profile: Profile) -> bool:
        """Demo applicants are public; any other profile needs its token or an officer."""
        if profile.access_hash is None:
            return True
        if is_officer(request):
            return True
        return auth.token_matches(profile.access_hash, request.headers.get(auth.PROFILE_TOKEN_HEADER))

    def readable_profile(request: Request, session: Session, profile_id: str) -> Profile:
        """The profile if this caller may read it. A private one reads as not found."""
        profile = session.get(Profile, profile_id)
        if profile is None or not can_read_profile(request, profile):
            raise HTTPException(404, f"Profile {profile_id!r} not found")
        return profile

    def readable_application(request: Request, session: Session, application_id: int) -> Application:
        application = session.get(Application, application_id)
        if application is None or not can_read_profile(request, application.profile):
            raise HTTPException(404, f"Application {application_id} not found")
        return application

    def document_extras(doc_id: int, document_type: str, sha256: str | None) -> dict[str, Any]:
        """The link to the original image (when kept) and the issuer-confirmation status."""
        has_image = app.state.images.find(sha256) is not None
        return {"image_url": f"/api/documents/{doc_id}/image" if has_image else None,
                "issuer_check": app.state.issuer.check(document_type, sha256)}

    api = APIRouter()

    # --- Status --------------------------------------------------------------------------

    @api.get("/health")
    def health(session: Session = Depends(get_session)) -> dict[str, Any]:
        """Liveness plus a database check, for preflight checks and the UI."""
        problems = schema_problems(engine)
        if problems:
            return {"status": "degraded", "database": "outdated schema: run scripts\\demo_reset.py",
                    "problems": problems, "schemes": list(schemes)}
        profiles = len(session.scalars(select(Profile.id)).all())
        return {"status": "ok", "database": "ok", "profiles": profiles, "schemes": list(schemes)}

    @api.get("/status")
    def status() -> dict[str, Any]:
        """What the status strip shows. Says whether a key or PIN is set, never the value."""
        ex = app.state.extractor
        return {
            "status": "ok",
            "provider": ex.provider.name,
            "model": ex.provider.model,
            "provider_key_set": ex.provider.missing_configuration() is None,
            "extraction_mode": "cache first" if ex.use_cache else "live",
            "confidence_cutoff": settings.confidence_cutoff,
            "image_quality_thresholds": {"min_sharpness": MIN_SHARPNESS, "min_contrast": MIN_CONTRAST},
            "explanations_enabled": app.state.explainer.enabled,
            "schemes": list(schemes),
            "public_demo": settings.public_demo,
            "officer_pin_required": True,
            "officer_actions_enabled": bool(settings.demo_pin),
            "officer_sign_in": bool(settings.demo_pin),
            "own_uploads_need_pin": settings.public_demo,
            "upload_limits": {"max_bytes": MAX_UPLOAD_BYTES, "max_mb": MAX_UPLOAD_MB,
                              "types": list(ALLOWED_UPLOAD_TYPES)},
            "rate_limits": {"uploads_per_minute": settings.uploads_per_minute,
                            "applications_per_minute": settings.applications_per_minute},
        }

    @api.post("/demo-pin")
    def check_demo_pin(request: Request) -> dict[str, Any]:
        """Check the officer PIN sent in the X-Demo-Pin header. Wrong guesses are rate-limited."""
        if not settings.demo_pin:
            raise HTTPException(403, "No officer PIN is set on this server.")
        ok = pin_given_and_correct(request)
        if not ok:
            raise HTTPException(403, "That officer PIN is not correct." if ok is False else "Enter the officer PIN.")
        return {"ok": True}

    # --- Officer sign-in -----------------------------------------------------------------

    @api.post("/officer/session")
    def officer_sign_in(body: OfficerSignIn, request: Request, response: Response) -> dict[str, Any]:
        """Sign in with a name and the officer PIN. Wrong PINs are rate-limited per visitor."""
        if not settings.demo_pin:
            raise HTTPException(403, "Officer sign-in is turned off: no officer PIN is set on this server.")
        name = auth.clean_officer_name(body.name)
        if not name:
            raise HTTPException(422, "Enter your officer name.")
        limiter: RateLimiter = request.app.state.limits["pin"]
        ip = client_ip(request)
        wait = limiter.blocked(ip)
        if wait is not None:
            raise _too_many("pin", wait)
        if not pin_matches(settings.demo_pin, body.pin):
            limiter.hit(ip)
            raise HTTPException(403, "That officer PIN is not correct.")
        token = auth.sign_session(settings.session_secret, name)
        response.set_cookie(auth.OFFICER_COOKIE, token, max_age=auth.SESSION_SECONDS, httponly=True,
                            samesite="strict", secure=request.url.scheme == "https", path="/")
        return {"officer": name, "token": token, "expires_in": auth.SESSION_SECONDS}

    @api.get("/officer/session")
    def officer_whoami(request: Request) -> dict[str, Any]:
        """Who is signed in: {"officer": null} when nobody is (not an error)."""
        return {"officer": session_officer(request)}

    @api.delete("/officer/session")
    def officer_sign_out(response: Response) -> dict[str, Any]:
        response.delete_cookie(auth.OFFICER_COOKIE, path="/")
        return {"signed_out": True}

    # --- Sample documents ----------------------------------------------------------------

    def _demo_files() -> dict[str, tuple[Path, str]]:
        return {f"{path.parent.name}/{path.name}": (path, doc_type) for path, doc_type in demo_documents()}

    @api.get("/demo-documents")
    def list_demo_documents() -> list[dict[str, Any]]:
        """The synthetic sample documents, and whether a cached reading of each exists."""
        rows = []
        for key, (path, doc_type) in _demo_files().items():
            rows.append({
                "id": key,
                "case": path.parent.name,
                "filename": path.name,
                "document_type": doc_type,
                "label": f"{DOCUMENT_LABELS.get(doc_type, doc_type)} · {path.parent.name}",
                "cached": app.state.extractor.is_cached(path.read_bytes(), doc_type),
                "url": f"/api/demo-documents/{key}",
            })
        return rows

    @api.get("/demo-documents/{case}/{filename}")
    def demo_document_file(case: str, filename: str) -> FileResponse:
        found = _demo_files().get(f"{case}/{filename}")
        if found is None:
            raise HTTPException(404, "No such sample document")
        path = found[0]
        return FileResponse(path, media_type="image/jpeg" if path.suffix.lower() in {".jpg", ".jpeg"} else "image/png")

    # --- Citizen -------------------------------------------------------------------------

    @api.get("/profiles")
    def list_profiles(request: Request, session: Session = Depends(get_session)) -> list[dict[str, Any]]:
        """The public demo applicants; a signed-in officer sees every profile."""
        return officer.list_profiles(session, include_private=is_officer(request))

    @api.get("/profiles/{profile_id}/applications")
    def profile_applications(profile_id: str, request: Request,
                             session: Session = Depends(get_session)) -> list[dict[str, Any]]:
        readable_profile(request, session, profile_id)
        return officer.profile_applications(session, schemes, profile_id)

    @api.get("/schemes")
    def list_schemes() -> list[dict[str, Any]]:
        return [scheme.model_dump() for scheme in schemes.values()]

    @api.get("/profiles/{profile_id}")
    def get_profile(profile_id: str, request: Request, session: Session = Depends(get_session)) -> dict[str, Any]:
        profile = session.scalar(
            select(Profile)
            .where(Profile.id == profile_id)
            .options(selectinload(Profile.documents).selectinload(Document.facts))
        )
        if profile is None or not can_read_profile(request, profile):
            raise HTTPException(404, f"Profile {profile_id!r} not found")
        return {
            "profile_id": profile.id,
            "label": profile.label,
            "demo": profile.access_hash is None,
            "documents": [
                {
                    "document_id": doc.id,
                    "document_type": doc.document_type,
                    "source": doc.source,
                    "filename": doc.filename,
                    "image_quality": doc.image_quality,
                    "extraction": {
                        "status": doc.extraction_status,
                        "source": doc.extraction_source,
                        "model": doc.extraction_model,
                        "error": doc.extraction_error,
                    },
                    "facts": [service.fact_payload(f) for f in doc.facts],
                    **document_extras(doc.id, doc.document_type, doc.sha256),
                }
                for doc in profile.documents
            ],
        }

    @api.post("/profiles/{profile_id}/documents", status_code=201, dependencies=[rate_limited("upload")])
    def upload_document(
        request: Request,
        profile_id: str,
        document_type: str = Form(...),
        file: UploadFile = File(...),
        session: Session = Depends(get_session),
    ) -> dict[str, Any]:
        """Upload one PNG or JPG document image (max 3 MB). Its fields are extracted, validated and cross-checked.

        Creates the profile if it does not exist yet. On the public demo, only the sample
        documents (whose readings are cached) are accepted unless the officer PIN is sent or an officer is signed in.
        """
        if document_type not in DOCUMENT_SCHEMAS:
            raise HTTPException(422, f"document_type must be one of {sorted(DOCUMENT_SCHEMAS)}")
        content = file.file.read(MAX_UPLOAD_BYTES + 1)
        try:
            check_upload(content)
        except UploadRejected as exc:
            raise HTTPException(exc.status_code, str(exc)) from None
        try:
            image_media_type(content)
        except ValueError as exc:
            raise HTTPException(422, f"{exc}. Upload a clear PNG or JPG image of the document.") from None
        if settings.public_demo and not app.state.extractor.is_cached(content, document_type) \
                and not session_officer(request):
            ok = pin_given_and_correct(request)
            if ok is False:
                raise HTTPException(403, "That officer PIN is not correct.")
            if ok is None:
                raise HTTPException(403, (
                    "This public demo accepts the sample documents only, so no model runs for unknown files. "
                    "Pick a sample document, or enter the officer PIN to upload your own synthetic image."))

        new_token = None
        existing = session.get(Profile, profile_id)
        if existing is None:
            new_token = auth.new_profile_token()
            created = service.create_profile(session, profile_id, actor=f"citizen:{profile_id}")
            created.access_hash = auth.hash_token(new_token)
        elif not can_read_profile(request, existing):
            raise HTTPException(403, "That profile ID is already taken. Start a new profile with a different ID.")
        app.state.images.save(content)  # the original, for officer review
        document, result, changes = service.ingest_document(
            session, app.state.extractor, profile_id, document_type, content,
            filename=file.filename, actor=f"citizen:{profile_id}", confidence_cutoff=settings.confidence_cutoff,
        )
        session.commit()
        facts = [service.fact_payload(f) for f in document.facts]
        own_fact_ids = {f["fact_id"] for f in facts}
        return {
            "profile_id": profile_id,
            "document_id": document.id,
            "document_type": document_type,
            "filename": document.filename,
            "sha256": document.sha256,
            "status": _document_status(facts, result.ok),
            "image_quality": document.image_quality,
            "extraction": {
                "extraction_source": result.extraction_source,
                "status": result.status,
                "provider": result.provider,
                "model": result.model,
                "attempts": result.attempts,
                "error": result.error,
                "raw_responses": result.raw_responses,
            },
            "facts": facts,
            "other_facts_changed": [c for c in changes if c["fact_id"] not in own_fact_ids],
            **document_extras(document.id, document_type, document.sha256),
            # Returned once, when this upload created the profile. Keep it: it is the only
            # way back into this private profile (the server stores just its hash).
            "profile_token": new_token,
        }

    @api.post("/profiles/{profile_id}/applications", status_code=201, response_model=DecisionOut,
              dependencies=[rate_limited("apply")])
    def submit_application(
        profile_id: str, body: ApplicationRequest, request: Request, session: Session = Depends(get_session)
    ) -> dict[str, Any]:
        readable_profile(request, session, profile_id)
        cutoff = settings.confidence_cutoff
        try:
            decision, audit = service.submit_application(
                session, schemes, profile_id, body.scheme_id, actor=f"citizen:{profile_id}",
                confidence_cutoff=cutoff, explainer=app.state.explainer,
            )
        except service.ProfileNotFound:
            raise HTTPException(404, f"Profile {profile_id!r} not found") from None
        except service.UnknownScheme:
            raise HTTPException(422, f"Unknown scheme_id {body.scheme_id!r}; see GET /schemes") from None
        except service.AlreadyDecided as exc:
            raise HTTPException(409, str(exc)) from None
        session.commit()
        possible = service.possible_schemes(
            session, schemes, profile_id, exclude=body.scheme_id, confidence_cutoff=cutoff
        )
        return service.decision_payload(
            decision, profile_id=profile_id, scheme=schemes[body.scheme_id],
            audit_event_id=audit.id, possible=possible,
        )

    @api.get("/applications/{application_id}")
    def get_application(application_id: int, request: Request,
                        session: Session = Depends(get_session)) -> dict[str, Any]:
        application = readable_application(request, session, application_id)
        events = session.scalars(
            select(AuditEvent).where(AuditEvent.application_id == application_id).order_by(AuditEvent.id)
        )
        return {
            "application_id": application.id,
            "profile_id": application.profile_id,
            "scheme_id": application.scheme_id,
            "decisions": [
                {
                    "decision_id": d.id,
                    "sequence": d.sequence,
                    "supersedes_decision_id": d.supersedes_decision_id,
                    "verdict": d.verdict,
                    "reason": d.reason,
                    "ruleset_version": d.ruleset_version,
                    "decided_by": d.decided_by,
                    "created_at": d.created_at,
                }
                for d in application.decisions
            ],
            "audit_events": [
                {
                    "audit_event_id": e.id,
                    "action": e.action,
                    "actor": e.actor,
                    "decision_id": e.decision_id,
                    "details": e.details,
                    "created_at": e.created_at,
                }
                for e in events
            ],
        }

    @api.get("/applications/{application_id}/audit")
    def application_audit(application_id: int, request: Request,
                          session: Session = Depends(get_session)) -> dict[str, Any]:
        readable_application(request, session, application_id)
        try:
            return officer.application_audit(session, application_id)
        except officer.CaseNotFound as exc:
            raise HTTPException(404, str(exc)) from None

    @api.get("/documents/{document_id}/image")
    def document_image(document_id: int, request: Request, session: Session = Depends(get_session)) -> FileResponse:
        """The original image of a document, for whoever may read its profile."""
        document = session.get(Document, document_id)
        if document is None or not can_read_profile(request, document.profile):
            raise HTTPException(404, "Document not found")
        path = app.state.images.find(document.sha256)
        if path is None:
            raise HTTPException(404, "The original image of this document was not kept.")
        return FileResponse(path, media_type=ImageStore.media_type(path),
                            headers={"Cache-Control": "private, no-store"})

    # --- Officer -----------------------------------------------------------------------

    def _officer_errors(call):
        try:
            return call()
        except officer.CaseNotFound as exc:
            raise HTTPException(404, str(exc)) from None
        except officer.ReasonRequired as exc:
            raise HTTPException(422, str(exc)) from None
        except officer.ActionRefused as exc:
            raise HTTPException(409, str(exc)) from None

    def _decision_response(session: Session, decision, audit) -> dict[str, Any]:
        application = session.get(Application, decision.application_id)
        return service.decision_payload(decision, profile_id=application.profile_id,
                                        scheme=schemes[application.scheme_id], audit_event_id=audit.id, possible=[])

    @api.get("/officer/queue")
    def officer_queue(verdict: list[str] | None = Query(default=None),
                      session: Session = Depends(get_session),
                      _officer: str = Depends(require_officer)) -> list[dict[str, Any]]:
        """Applications with their latest decision, awaiting-officer cases first. Filter with ?verdict=..."""
        return officer.officer_queue(session, schemes, verdict, cutoff=settings.confidence_cutoff)

    @api.get("/officer/cases/{application_id}")
    def case_detail(application_id: int, session: Session = Depends(get_session),
                    _officer: str = Depends(require_officer)) -> dict[str, Any]:
        detail = _officer_errors(lambda: officer.case_detail(
            session, schemes, application_id, cutoff=settings.confidence_cutoff))
        for doc in detail["documents"]:
            doc.update(document_extras(doc["document_id"], doc["document_type"], doc.pop("sha256", None)))
        return detail

    @api.post("/officer/cases/{application_id}/evidence", status_code=201)
    def resolve_evidence(application_id: int, body: EvidenceResolutionRequest,
                         session: Session = Depends(get_session),
                         signed_in: str = Depends(require_officer)) -> dict[str, Any]:
        """Confirm or reject one fact (typed reason required).

        Returns the re-evaluated *suggested* verdict. No decision is recorded: the case
        still needs an explicit officer decision.
        """
        result = _officer_errors(lambda: officer.resolve_evidence(
            session, schemes, application_id, fact_id=body.fact_id, resolution=body.resolution,
            reason=body.reason, officer=signed_in or body.officer, cutoff=settings.confidence_cutoff,
            explainer=app.state.explainer))
        session.commit()
        return result

    @api.post("/officer/cases/{application_id}/decision", status_code=201, response_model=DecisionOut)
    def officer_decision(application_id: int, body: OfficerDecisionRequest,
                         session: Session = Depends(get_session),
                         signed_in: str = Depends(require_officer)) -> dict[str, Any]:
        """approve / reject / override. Approval is refused (409) while flagged evidence is unresolved."""
        decision, audit = _officer_errors(lambda: officer.officer_decide(
            session, schemes, application_id, action=body.action, verdict=body.verdict,
            reason=body.reason, officer=signed_in or body.officer, cutoff=settings.confidence_cutoff,
            explainer=app.state.explainer))
        session.commit()
        return _decision_response(session, decision, audit)

    app.include_router(api, prefix="/api")
    # The original paths, used by the Streamlit fallback and earlier scripts. Same handlers,
    # same limits and PIN checks.
    app.include_router(api, include_in_schema=False)

    _mount_website(app, settings.web_dist_dir)
    return app


def _mount_website(app: FastAPI, dist: Path) -> None:
    """Serve the built single-page site from ``dist``; unknown paths get index.html."""
    dist = Path(dist)
    if (dist / "assets").is_dir():
        app.mount("/assets", StaticFiles(directory=dist / "assets"), name="assets")
    root = dist.resolve()

    @app.get("/", include_in_schema=False)
    @app.get("/{path:path}", include_in_schema=False)
    def website(path: str = ""):
        if path == "api" or path.startswith("api/"):
            raise HTTPException(404, "Not found")
        if path:
            candidate = (dist / path).resolve()
            if candidate.is_file() and root in candidate.parents:
                return FileResponse(candidate)
        index = dist / "index.html"
        if not index.is_file():
            return UTF8JSONResponse(status_code=404, content={
                "detail": "The website is not built yet. Run: cd web; npm install; npm run build"})
        return FileResponse(index, media_type="text/html; charset=utf-8",
                            headers={"Cache-Control": "no-cache", "Content-Security-Policy": WEBSITE_CSP})
