# VerifyOnce

Citizens prove the same facts again and again: the same identity card, income certificate and marksheet for every scheme they apply to. VerifyOnce checks those documents once and reuses the result for every scheme. A vision model (Gemini, on Google's free tier) reads the fields from each document image. Plain code then checks or flags every field (it does **not** confirm documents with the authority that issued them; see [What "checked" means](#what-checked-means)), rules written in YAML decide each application and cite the documents behind the decision, and an officer reviews only the uncertain cases and signs off every one of them. When a citizen is turned down for one scheme, the site suggests the others they may qualify for, and they can apply with the same checked documents, no re-upload.

Built for Homingo Hackathon Edition 01, Automation track, problem statement B2: AI for the government office. **All people, documents and schemes in this repo are fictional.**

Built with AI assistance (Claude Code). All design decisions, testing and review were done by the author.

**Demo video:** https://youtu.be/nduty-0n-VY
Backup copy (Google Drive): https://drive.google.com/drive/folders/1YNNg6c8a5_8zJOEXYFWwoMRpsiWd3lk4?usp=drive_link

**Live demo:** https://verifyonce.onrender.com

![VerifyOnce Citizen Service Portal showing a scholarship rejection and the fee waiver offer](docs/screenshot.png)

*Arjun Mehta, a fictional demo applicant, is not eligible for the scholarship on marks, and the site offers the fee waiver he qualifies for with the same documents.*

![Officer console showing a case that waits for an officer, with the name conflict shown side by side](docs/screenshot-officer.png)

*Ishan Rao's income certificate spells his name "Ishan Rau", so his case waits for an officer, with both values side by side and approval blocked until they are resolved.*

## After judging: what changed

The judges' feedback named three things to improve. Each is now addressed in the code, not only in the docs:

| Feedback | What changed |
|---|---|
| Tested on only 3 synthetic marksheets; no comparison against manual work | `scripts/evaluate.py` runs every document through the real pipeline and compares each field with the value a careful clerk types from the image. It reports silent errors (wrong values that passed the checks) and compares officer workload with checking every field by hand. `scripts/make_eval_set.py` generates a larger set: 20 applicants, 60 documents, clean scans, tilted phone photos, faded copies and blurry scans, with planted name typos. Results: [docs/evaluation.md](docs/evaluation.md). |
| Original uploaded documents are discarded, so officers can't see the source image | Every upload's original image is kept, stored by its SHA-256. The officer's case page has an **Original documents** panel, and each flagged field links to its image. Citizens see their own images. Images are served only to an officer or to the profile's owner, never cached by the browser. |
| Unauthenticated reads of profiles and cases; demo officer PIN published; calls checks "verification" without checking with issuing authorities | Officers sign in (name and PIN) and get a signed, expiring, HttpOnly session. The queue, cases, evidence and decisions all need it, and the signed-in name is the one recorded. A new citizen profile is private: only the browser that created it holds its access token (the server stores only a hash). The PIN is no longer published. The site says "checked", not "verified", and every document shows that it was **not** confirmed with the issuing authority. |

## Live demo

**[verifyonce.onrender.com](https://verifyonce.onrender.com)**

- It runs on Render's free plan, which sleeps when nobody has used it for a while. The first load after that can take about a minute.
- It runs on a free host with no API key: sample documents are answered from the cache, and the demo data resets whenever the host restarts.
- The officer console needs an officer sign-in. The officer PIN is shared privately with the judges and is not published.

It is deployed from [`render.yaml`](render.yaml): one free web service, no API key, with the officer PIN (`DEMO_PIN` or `OFFICER_PIN`) entered in the Render dashboard rather than stored in the repo.

## Run it in 5 minutes without any API key

You need Git and Python 3.13. You do **not** need an API key, a `.env` file or Node.js: Gemini's readings of the 16 synthetic demo documents are committed in `data/cache/`, and the built website is committed in `web/dist/`.

**Windows (PowerShell)**

```powershell
git clone https://github.com/yuktaa28/VerifyOnce.git
cd VerifyOnce
py -3.13 -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe scripts\demo_reset.py
.venv\Scripts\python.exe scripts\serve.py
```

**macOS or Linux**

```bash
git clone https://github.com/yuktaa28/VerifyOnce.git
cd VerifyOnce
python3.13 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python scripts/demo_reset.py
.venv/bin/python scripts/serve.py
```

Tested on Windows with Python 3.13. The macOS and Linux commands follow the same steps but have not been tested.

Open http://127.0.0.1:8000. If port 8000 is taken, add `--port 8080` to the last command and open that port instead.

**`EXTRACTION_USE_CACHE=1` is the setting for evaluators.** With no key set, `serve.py` turns it on for the run and says so when it starts: uploads of the 16 demo documents are answered from `data/cache/`, and the site badges those readings `cache`. Stop the server with Ctrl+C. To go back to the starting state, stop it, run `demo_reset.py` again, and start `serve.py` again.

Then try the main flow (about a minute):

1. **Check eligibility and apply** → the **Arjun Mehta** card under *Demo applicants* → **Apply** on the *State Student Scholarship* card. The result is **Not eligible**: his marks, 52%, are below the 60% minimum.
2. Click **Apply for Income-Based Fee Waiver** in the green *You may qualify for* box. **Approved**, with the same documents and no re-upload.
3. **Officer console** → sign in with any officer name and the **officer PIN that `serve.py` printed** when it started → **Review** next to Ishan Rao. His income certificate spells his name differently (the differing letter is highlighted), so the case waits for an officer. The *Original documents* panel shows the three images the case was decided on.
4. **Citizen services** → **Upload documents** → *Or start a new profile*: type `demo-judge`, **Start**. In the *Demo sample documents* box, pick one under *Or use a sample document*, then **Upload and read**. Its fields come from the cache (badged `cache`) and are checked or flagged. The new profile is private to your browser; the original image is shown beside its fields.
5. Top bar → *Language* → **हिन्दी** or **मराठी**.

[DEMO.md](DEMO.md) has the full click-through and the 3-minute demo script.

## How it works

1. **Upload once.** A citizen uploads an identity card, an income certificate and a marksheet (PNG or JPG, at most 3 MB). The original image is kept, so an officer can always see what was read.
2. **Read.** Gemini reads each image into a fixed JSON schema. Every field gets a value (empty if unreadable, never guessed) and a confidence. Text inside a document is treated as data, never as instructions.
3. **Check.** Plain code checks every field: validators (dates, amounts, ranges), an image-quality check (sharpness and contrast, measured without a model), a comparison across documents (is the name the same on all three?) and a confidence cutoff. Each field ends up *checked* or *flagged*, with the reason. (In the code and the API this status is still called `verified`.)
4. **Decide.** Rules in `schemes/*.yaml` decide each application. Evidence that cannot be trusted sends it to review; otherwise a failing rule rejects it and passing rules approve it. The model never decides.
5. **Review.** An officer works only the review cases: resolves each flagged field with a typed reason, then approves, rejects or overrides. Every step goes into an append-only audit trail.
6. **Reuse.** The checked profile is reused for every other scheme. A rejection comes with the schemes the citizen may still qualify for.

More detail below: [How a document becomes facts](#how-a-document-becomes-facts), [How decisions are made](#how-decisions-are-made), [Officer rules](#officer-rules) and the [architecture diagram](#architecture).

## What's real, what's cached, what's seeded

| Part | In the no-key demo | Where |
|---|---|---|
| Eligibility rules and verdicts | **Real.** Deterministic code evaluates every application as you submit it. | `schemes/*.yaml`, `backend/evaluator.py` |
| Checks: validators, image quality, cross-document checks | **Real.** Runs on every upload. | `backend/verification.py`, `backend/image_quality.py` |
| Original document images | **Real.** Kept for every upload (`data/uploads/`, by SHA-256); seeded cases link to their sample images. | `backend/storage.py` |
| Confirmation with the issuing authority | **Not connected.** Every document says so. A connector for an issuer's own service would plug in here. | `backend/issuer.py` |
| Officer workflow and audit trail | **Real.** Stored in a local SQLite database. | `backend/officer.py` |
| Reading the 16 synthetic sample documents | **Cached.** Real Gemini replies (`gemini-3.5-flash-lite`) recorded by `scripts/prime_cache.py`. An entry is used only if its values match the model's recorded reply. Badged `cache` on the site. | `data/cache/` |
| Reading any other upload | **Live, with a key.** With no key, its fields are stored empty and flagged ("GEMINI_API_KEY is not set") and the document goes to officer review. | `backend/extraction.py` |
| The five demo applicants and the two cases awaiting review | **Seeded.** `demo_reset.py` loads fixed values, so no model runs for them. Badged `seed fixture`. | `backend/seed.py` |
| People, documents and schemes | **Fictional.** Synthetic, watermarked images. | `data/documents/` |
| Decision explanations | **Rule tables and templates.** Generated explanations are off by default (`EXPLANATIONS_ENABLED=0`). | `backend/explanations.py` |

## What "checked" means

VerifyOnce reads a document and checks it for consistency: are the values well formed, is the image sharp enough, is the model confident, and do the documents agree with each other. That catches unreadable scans, typing slips and documents that contradict each other. It does **not** prove that a certificate is genuine: a well-made forgery with consistent values would pass. Only the authority that issued a document can confirm it, and this demo is not connected to any issuer. So the site says *checked*, never *verified*, and every document carries the line "Not confirmed with the issuing authority". The hook for a real issuer check is `backend/issuer.py`; its result is shown on every document and case.

## Evaluation

[docs/evaluation.md](docs/evaluation.md) is generated by `scripts/evaluate.py`. Every document goes through the real pipeline (image-quality check, model reading, checks) and each field is compared with the value a careful clerk types from the image. A wrong value that passed the checks is a **silent error**, the case that matters most.

On the 16 demo documents (the committed readings of real Gemini runs): 52 of 53 fields read correctly, the one misread field was flagged, and there were **0 silent errors**. An officer looks at 7 flagged fields once, against 159 field checks by hand (53 fields for each of the 3 schemes). These are field counts: nobody was timed, so no time saving is claimed.

The larger generated set (20 applicants, 60 documents: clean scans, tilted phone photos, faded copies, blurry scans, and planted one-letter name typos) needs a model key to read:
```powershell
.venv\Scripts\python.exe scripts\make_eval_set.py
.venv\Scripts\python.exe scripts\evaluate.py --set eval
```
About 60 free-tier calls; readings are cached in `data/eval-cache/`, so a run stopped by a rate limit resumes. The report then shows both sets side by side. Limits: synthetic documents only, one model, one run per document.

## Languages

The citizen pages are available in English, Hindi (हिन्दी) and Marathi (मराठी). The Hindi and Marathi translations were written for this demo and **have not been professionally reviewed**. [translations-review.md](translations-review.md) lists every string side by side for a reviewer. English is the reference and the fallback for anything without a translation, and the officer console stays in English.

## Limitations and responsible use

- **Synthetic data only.** Every person, document and scheme here is fictional. **Never upload real personal data or real identity documents.**
- **Checked, not confirmed with the issuer.** VerifyOnce checks documents for consistency; it cannot tell a consistent forgery from a real certificate. See [What "checked" means](#what-checked-means).
- **Evaluated on synthetic documents only.** See [Evaluation](#evaluation). Real phone photos and real certificates will differ.
- **Human review for uncertain cases.** Missing, unreadable, low-confidence, blurry or conflicting evidence always goes to an officer. The system never rejects on evidence it does not trust.
- **Deterministic rules decide eligibility.** The model only reads fields from documents. Rules in YAML files decide every verdict, and the optional explanations never change one.
- **Officer sign-off ends every review case.** A case sent to review closes only with an officer's approve, reject or override, recorded with a typed reason in an append-only audit trail.
- **Image-quality thresholds are tuned on synthetic images.** Real phone photos and scans may need the thresholds retuned.
- **Model confidence is not trusted on its own.** In testing, the model gave the same 0.8 to correct and incorrect readings of a blurry scan. Deterministic checks (validators, image quality, cross-document comparison) decide what is flagged.
- **A free-tier model's availability and limits can change.** Models get overloaded (503), quotas run out (429), and models are retired or closed to new accounts. The app retries, then sends documents to review. Demo documents can be served from a cache of real runs.
- **Hidden instructions in documents.** The prompt ignores them and the schema refuses extra fields. A model that obeyed an instruction while keeping to the schema would not be caught by the schema alone.
- **Demo-grade authentication.** Officers sign in with their name and one shared officer PIN, so the PIN proves someone is an officer but not which one: a real deployment needs individual accounts (for example the department's single sign-on). Citizen profiles are protected by a token kept in the browser, with no account recovery: clearing the browser's storage loses access to a private profile. Rate limits are per server process and reset on restart. This is a demo, not a production system.

## Tests

The main suite runs offline and needs no key, no `.env` and no Node: the model is mocked. The legacy Streamlit tests are skipped unless `requirements-legacy.txt` is installed.

```powershell
.venv\Scripts\python.exe -m pytest
```
On macOS or Linux: `.venv/bin/python -m pytest`.

Opt-in extras:

- **Browser tests** (free). They drive the Microsoft Edge or Google Chrome already installed, so there is no browser download. They check every page's structure (one h1, breadcrumb, header, notice, footer), that no page scrolls sideways at 375 or 320 px, the text-size, high-contrast, skip-link and language controls, labelled form controls, the reject-then-fee-waiver and officer flows, and the Hindi and Marathi pages (the `lang` attribute, translated headings and verdicts, the English fallback for a missing key or an unknown backend sentence, and that the officer console stays English).
  ```powershell
  .venv\Scripts\python.exe -m pip install -r requirements-e2e.txt
  .venv\Scripts\python.exe -m pytest -m e2e --run-e2e
  ```
- **Live model tests**: 3 real Gemini calls, so they need `GEMINI_API_KEY` (see [Setup with an API key](#setup-with-an-api-key-optional)).
  ```powershell
  .venv\Scripts\python.exe -m pytest -m live --run-live -s
  ```
- **TypeScript check** (needs Node.js): `cd web; npm ci; npm run typecheck; cd ..`

## Reference

1. [What it does](#what-it-does)
2. [Architecture](#architecture)
3. [Setup with an API key (optional)](#setup-with-an-api-key-optional)
4. [Run the app](#run-the-app)
5. [Legacy Streamlit UI](#legacy-streamlit-ui)
6. [Public demo safety](#public-demo-safety)
7. [Demo day](#demo-day)
8. [How a document becomes facts](#how-a-document-becomes-facts)
9. [How decisions are made](#how-decisions-are-made)
10. [Officer rules](#officer-rules)
11. [Add a scheme](#add-a-scheme)
12. [Optional explanations](#optional-explanations)
13. [Scripts](#scripts)
14. [API](#api)
15. [Seed cases and documents](#seed-cases-and-documents)
16. [Configuration](#configuration)
17. [Licence](#licence)

## What it does

The public website (React, served by the API itself) is styled as a government service portal: the "VerifyOnce Citizen Service Portal" of a fictional "Department of Citizen Services (Demo)", with an original shield seal (no real emblem, flag or department). It has a home page, citizen services (upload documents, apply for schemes, track applications), an officer console, How it works, Help, and accessibility, privacy, terms, contact and sitemap pages. Every page has text-size (A-, A, A+), high-contrast and language controls (English, हिन्दी, मराठी), a skip link and a breadcrumb trail. An older Streamlit UI is kept as a [legacy fallback](#legacy-streamlit-ui).

- **Citizen:** pick a demo applicant (or start a new profile) and see a dashboard: documents on file, a checklist of what is checked or flagged, applications, and the next step. Upload an ID card, income certificate and marksheet once (drag and drop, PNG or JPG up to 3 MB, or one of the synthetic samples). Each field is shown with its confidence, its status (checked or flagged), the original image and the plain reason for any flag.
- **Apply:** each scheme is a card that lists what it checks. The answer comes with a rule-by-rule table and what happens next. If a scheme rejects you, the app suggests others you may qualify for, and you can apply with the same checked profile and no re-upload.
- **Track:** each application shows its progress (submitted, checked against the rules, officer review, decision), why it is waiting for an officer, what the citizen needs to do, and the full decision record and history.
- **Officer:** work a queue of cases awaiting review, with summary counts, search by applicant, scheme or case number, and sorting. Each case opens with why it needs an officer. See conflicts side by side with the differing characters highlighted (for example the name on the ID vs on the income certificate) and the image-quality measurements, resolve each flagged fact with a typed reason, then approve, reject or override. Every step lands in an append-only audit trail.
- **What decides:** rules in YAML files decide eligibility. The model only reads documents.

## Architecture

```mermaid
flowchart LR
    site["Website (React + Tailwind)<br/>served at /"] -->|"/api"| api
    streamlit["Streamlit UI<br/>(legacy fallback)"] -->|HTTP| api
    subgraph api["FastAPI: one process serves the site and /api"]
        direction LR
        extract["Extraction<br/>Gemini free tier"] --> verify["Verification<br/>validators, image quality,<br/>cross-document checks"]
        verify --> facts[("Facts")]
        facts --> evaluate["Evaluator<br/>deterministic rules<br/>from schemes/*.yaml"]
        evaluate --> decisions[("Decisions + audit trail<br/>append-only")]
        decisions --> work["Officer workflow<br/>resolve evidence,<br/>approve / reject / override"]
        work --> decisions
        decisions -. "optional, off by default" .-> explain["Explanations<br/>(template fallback)"]
    end
    extract <-->|"EXTRACTION_USE_CACHE=1"| cache[("data/cache<br/>results of real runs")]
    decisions --- db[("SQLite")]
```

## Setup with an API key (optional)

The quick start above needs no key. A free key from Google AI Studio lets the app read your own synthetic images live. After the quick start, in the `VerifyOnce` folder:

```powershell
copy .env.example .env
```
(`cp .env.example .env` on macOS or Linux.) Open `.env` and paste the key on the GEMINI_API_KEY line, right after the equals sign. `.env` is git-ignored: never commit it. Then check the setup; preflight reports PASS/FAIL for each check and never prints the key:
```powershell
.venv\Scripts\python.exe scripts\preflight.py
```
The template keeps `EXTRACTION_USE_CACHE=1`, so the demo documents are still answered from the cache and only other uploads call Gemini. Set it to `0` to read everything live.

## Run the app

`scripts\serve.py` serves the website and the API together on http://127.0.0.1:8000, from the `VerifyOnce` folder:
```powershell
.venv\Scripts\python.exe scripts\serve.py
```
Options: `--port 8080`, `--host`, `--build` (always rebuild first), `--no-build` (never rebuild), `--build-only` (rebuild, then exit).

- **Node.js is optional.** The built website is committed in `web/dist/`, together with a hash of the sources it was built from (`web/dist/.source-hash`). If Node.js 20.19 or newer is installed and the files in `web/` no longer match that hash, `serve.py` rebuilds the site first (`npm ci` if needed, then `npm run build`). Without Node it serves the committed build.
- **After changing anything in `web/`**, run `scripts\serve.py --build-only` and commit `web/dist` with your change. A test fails if the committed build does not match the sources.
- The API answers under `/api/...` (interactive docs at `/docs`). Its original unprefixed paths still answer, for the Streamlit UI and earlier scripts.
- **Website development** with live reload, in two windows: start the API (`.venv\Scripts\python.exe -m uvicorn backend.main:app --port 8000`), then `cd web; npm run dev` and open http://localhost:5173 (it forwards `/api` to port 8000).

What you see on the site:

- **Every page** shows a permanent "Synthetic data - demo only. Never upload real documents." notice bar and a "Demo environment" label. The footer has a System status line (API and database), with the model, live or cache-first extraction, thresholds and public demo on or off under *Technical details*.
- **Languages:** citizen pages are available in English, Hindi and Marathi. The choice is saved in the browser and sets the page's `lang`. All strings live in `web/public/locales/{en,hi,mr}.json`; English is the reference and the fallback for any missing key. Verdict reasons, rule results and flags come from the backend in English: the site matches each sentence to a template in the same files (`msg.*` keys) and fills in the same values, or shows the English original if no template fits. Nothing is machine-translated at run time. The officer console, case histories, rule IDs, profile IDs and the `live`/`cache`/`seed fixture` badges stay in English. Noto Sans Devanagari (SIL Open Font License) is bundled. Proofreading table: [translations-review.md](translations-review.md), regenerated with `.venv\Scripts\python.exe scripts\translations_review.py`.
- **Names and times:** applicants appear by the name on their documents, such as "Arjun Mehta (demo applicant)", with their scenario as a second line. The profile ID appears only in a case's *Profile ID* row and in the API. Times are shown in Indian Standard Time, such as "28 Nov 2026, 4:37 pm IST"; the API keeps ISO timestamps.
- **Accessibility:** WCAG 2.1 AA contrast in both colour modes, landmarks, one h1 per page, labelled form controls with required markers, statuses as text plus icon, and layouts that work at 320 px and at 200% zoom. The font (Source Sans 3, SIL Open Font License) is bundled and served by the app itself.
- **Display rules:** ID numbers are always masked. Every extracted fact carries a badge saying where it came from: `live` or `cache` and the model, or "seed fixture" for seeded data.
- **Errors:** failures show a short message, never a stack trace. Details stay in the server windows.

## Legacy Streamlit UI

**Legacy, kept only as a local fallback.** The Streamlit UI in `frontend/` came before the website. It has the citizen and officer pages but gets no new features, no translations and no portal design. It is an officer tool: set `OFFICER_PIN` (in `.env` or the window) to the API's officer PIN, and it sends it with every request. It is not installed by default. Install it once, then run the API and the UI in two windows:
```powershell
.venv\Scripts\python.exe -m pip install -r requirements-legacy.txt
```
```powershell
.venv\Scripts\python.exe -m uvicorn backend.main:app --port 8000
```
```powershell
.venv\Scripts\python.exe -m streamlit run frontend\app.py --server.port 8501
```
Open http://localhost:8501. Only `serve.py` turns on the cache by itself: without a key, run `$env:EXTRACTION_USE_CACHE="1"` in the API's window before starting uvicorn. Streamlit pages show a "SYNTHETIC DATA - DEMO ONLY" banner.

## Public demo safety

Everything is in memory and free: no external service.

- **Uploads:** PNG or JPG only, checked from the file's content, at most 3 MB (413), with a plain message for anything else (422). Bodies over the limit are refused before they are read.
- **Officer sign-in:** the queue, case pages, evidence, decisions and other people's document images need a signed-in officer. Signing in (`POST /officer/session` with a name and the officer PIN) sets a signed session cookie (HttpOnly, SameSite=Strict, 8 hours). The session secret is random per server start unless `SESSION_SECRET` is set, so a restart signs everyone out. API clients may send the PIN in `X-Demo-Pin` instead. With no officer PIN set, the officer console is off. `serve.py` makes a random PIN for the run when none is set, and prints it.
- **Private citizen profiles:** a new profile gets a random access token, returned once and kept in the browser (`X-Profile-Token`); the server stores only its SHA-256. Without the token, the profile, its applications, audit history and images answer 404, and its ID cannot be taken over. The seeded demo applicants are public so visitors can try them.
- **Rate limits per IP address:** 10 uploads and 30 applications per minute (`RATE_LIMIT_UPLOADS_PER_MINUTE`, `RATE_LIMIT_APPLICATIONS_PER_MINUTE`), then 429 with `Retry-After`. Wrong PIN guesses: 5 per minute.
- **Behind a hosting proxy**, set `TRUSTED_PROXIES` (`render` on Render) so each visitor is limited on their own address. The address is then taken from `X-Forwarded-For`, but only for requests that come through those proxies, and only the entry the proxy added, so a visitor cannot pick an address. Without it, forwarded headers are ignored. `*` is refused.
- **`PUBLIC_DEMO=1`:**
  - Extraction defaults to the cache (unless `EXTRACTION_USE_CACHE` is set).
  - Uploads are accepted only for the synthetic samples whose readings are cached, so no model runs for unknown files, unless the visitor enters the officer PIN or is signed in as an officer.
- **The officer PIN** (`OFFICER_PIN`, or `DEMO_PIN`) comes only from the environment. It is never written in the site's code, `/status` or logs, and is compared in constant time. If a visitor types it for an upload, the site keeps it in the browser tab's session storage.
- **No stack traces** in any response. **CORS** is off: the site and API share one origin. `CORS_ORIGINS` adds specific origins only if ever needed. Pages carry a Content-Security-Policy (own scripts only) and refuse framing.
- **Original images** are served only to a signed-in officer or the profile's owner, with `Cache-Control: no-store`.

## Demo day

See **[DEMO.md](DEMO.md)** for the 3-minute and 60-second scripts.

```powershell
.venv\Scripts\python.exe scripts\demo_reset.py    # known state: 2 cases awaiting an officer
.venv\Scripts\python.exe scripts\preflight.py     # PASS/FAIL list (expects a .env with a key)
```

**If the API is slow or down on demo day, set `EXTRACTION_USE_CACHE=1`.** In `.env`, or for one window with `$env:EXTRACTION_USE_CACHE="1"`, then restart the API. Uploads of the 16 demo documents are then served from `data/cache/`, which holds results from real earlier runs and is committed in the repo (`scripts\prime_cache.py` adds any that are missing, with a key). The UI labels them `cache`, with the model that produced them. With no key at all, `serve.py` turns this on by itself.

## How a document becomes facts

1. **Extraction** (`backend/extraction.py`). Gemini reads the image into a fixed JSON schema per document type. Each field has a `value` (null if unreadable, never guessed) and a `confidence` from 0 to 1. Gemini is called with `temperature` 0, and the reply is constrained to the schema, then re-checked with extra keys forbidden.
   - The prompt treats document text as untrusted data. Instructions inside a document are ignored.
   - **Retries:** a reply that breaks the schema gets one retry. Transient errors (429, 408, 5xx such as 503, timeouts) get up to 3 attempts, waiting 2s and then 5s.
   - **No fallback model:** a refusal, a blocked reply, an authentication error, or retries that run out means every field is stored empty and flagged, and an officer decides.
   - **Cache:** results are cached by file hash in `data/cache/`. Only real model replies are ever written, and an entry whose values do not match the model's recorded reply is ignored.
   - `EXTRACTION_PROVIDER=anthropic` switches to Anthropic (paid). Everything else stays the same.
2. **Verification** (`backend/verification.py`). Each fact moves from `unverified` to `verified` or `flagged`. It is flagged when:
   - its value is null;
   - a validator fails (date of birth parses and is between 1900 and today; income is a non-negative whole number; marks are 0-100; ID is 4 digits);
   - its confidence is below the cutoff (0.85);
   - its image failed the image-quality check;
   - or its name or date of birth disagrees with another document.
3. **Image quality** (`backend/image_quality.py`, no model involved).
   - **What is measured:** sharpness (the variance of a Laplacian filter) and contrast (the standard deviation of the grey levels), both at a fixed 1000-pixel width.
   - **Thresholds:** sharpness 35, contrast 15. They come from our 16 synthetic documents: the clean ones score 137-217 and 42-67, the blurry one 8.3 and 4.7.
   - **Below either threshold:** every fact from that document is flagged, whatever the model's confidence.

## How decisions are made

Plain code makes every decision (`backend/evaluator.py`). The model never decides. Precedence, first match wins:

1. **needs_human_review**: evidence a scheme needs is missing, unreadable or invalid, below the confidence cutoff, only read from a blurry or low-contrast image, or conflicting across documents.
2. **reject**: the evidence is reliable and at least one rule fails.
3. **approve**: the evidence is reliable and every rule passes.

Review wins over reject on purpose: a rejection based on a misread document would deny a benefit someone qualifies for. Every rule is still evaluated and recorded as pass, fail or unresolved.

- **Covered readings:** a low-confidence or low-quality reading that agrees with a confident reading from a good document is covered by it. A disagreeing one is still a conflict.
- **Name matching:** names match across case, spacing, initials and word order ("Ravi K. Patil" = "Ravi Patil"). A different spelling is a real conflict ("Ishan Rao" vs "Ishan Rau").
- **Records:** facts keep every observation. Decisions are immutable (both the ORM and a SQLite trigger refuse updates). Only the last 4 digits of an ID are ever stored.

| Scheme (`schemes/*.yaml`) | Rules | Identity evidence |
|---|---|---|
| State Student Scholarship | income ≤ ₹3,00,000 and marks ≥ 60% | name, date of birth, ID last 4 |
| Income-Based Fee Waiver | income ≤ ₹4,50,000 | name, date of birth, ID last 4 |
| Merit Book Grant | marks ≥ 75% and income ≤ ₹5,00,000 | name, date of birth, ID last 4 |

## Officer rules

`backend/officer.py`:

- **A review case ends only with an officer decision.** It stays in the queue as *awaiting officer decision* until an officer approves, rejects or overrides. Nothing automatic closes it, and the citizen cannot resubmit over it.
- **Resolving evidence** (confirm or reject one flagged fact) needs a typed reason. It records an audit event and shows the re-evaluated result as **Suggested: <verdict>**, but records no decision.
- **Approve** is blocked while flagged evidence is unresolved, and needs the suggested verdict to be approve.
- **Override** and **reject** need a typed reason.
- **Every officer decision** creates a new Decision and an AuditEvent linked to the original decision. Decisions are superseded, never edited.
- **Officers sign in.** The signed-in name is recorded as `officer:<name>`; a name typed in a request body is ignored while signed in. One PIN is shared by all officers (see [Limitations](#limitations-and-responsible-use)).

## Add a scheme

Add one YAML file to `schemes/`, named after its id. No code changes. The Merit Book Grant was added this way:

```yaml
id: merit_book_grant
name: Merit Book Grant
ruleset_version: "2026.1"
description: A grant for textbooks for students who scored at least 75% and whose family income is at most 500000 INR.
required_fields: [name, date_of_birth, id_last4]   # identity evidence checked first
rules:
  - {id: minimum_marks, field: marks_percent, op: gte, value: 75, description: Marks must be at least 75%.}
  - {id: income_limit, field: annual_income_inr, op: lte, value: 500000, description: Income must be at most 500000 INR.}
```

- **Operators:** `gte`, `lte`, `eq`, `in`, `exists`.
- **Fields:** `name`, `date_of_birth`, `state`, `annual_income_inr`, `marks_percent`, `id_last4`.
- **Loading:** restart the API to load a new file. A malformed file is refused at startup with a clear error.

## Optional explanations

Off by default (`EXPLANATIONS_ENABLED=0`), so the demo makes no extra API calls.

- **What you get:** with `EXPLANATIONS_ENABLED=1`, each recorded decision gets a 2-3 sentence explanation for the citizen and a short brief for the officer, written by Gemini.
- **What Gemini sees:** only structured decision data (verdict, rule outcomes, flag types and their numbers). Never document text or names.
- **Validation:** the text may not mention a rule ID, number or name that is not in the decision, and must state the same outcome as the verdict.
- **Fallback:** on any API error, a 429 or 503 after retries, or a failed validation, a template explanation is used instead.
- **Storage:** stored on the decision and labelled "generated" (with the model) or "template". It never makes or changes a verdict.

## Scripts

| Command | What it does |
|---|---|
| `scripts\serve.py` | One command: serves the website and the API on port 8000 (or `$PORT`). Rebuilds the website first only if Node is installed and `web/` changed; turns on the cache when no key is set. |
| `scripts\demo_reset.py` | Wipes and rebuilds the demo database: five seed profiles, plus two scholarship cases awaiting an officer (`seed-name-mismatch`, `seed-low-confidence`). `--clean` leaves no applications. `seed-below-marks` is kept application-free for the live demo moment. Same result every run. |
| `scripts\preflight.py` | PASS/FAIL: `.env` exists, key set (never printed), API `/health`, database (and schema version), demo cache complete, live or cached mode. |
| `scripts\prime_cache.py` | Runs real extraction once per demo document and caches the result. Skips cached files, so it is safe to re-run, and lists failures to retry. Needs a key. |
| `scripts\metrics.py` | Time-to-verdict per seed case and scheme, the automatic vs review share, and review cases closed by an officer in the demo database. Only measured numbers. |
| `scripts\list_models.py` | Gemini models your key can use that accept images (names only). |
| `scripts\live_check.py` | Real extraction of the clean, blurry and (`--injection`) prompt-injection marksheets, or a whole case with `--profile <case>`. |
| `scripts\run_seed_cases.py` | Every seed profile through both original schemes, expected vs actual. |
| `scripts\make_documents.py` | Regenerates the synthetic document images and manifests. |
| `scripts\make_eval_set.py` | Generates the evaluation set in `data/eval/` (20 applicants by default, four capture conditions, ground truth in each manifest). Same set every run. |
| `scripts\evaluate.py` | Runs a document set through the real pipeline and compares every field with ground truth and with checking by hand. Writes `docs/evaluation.md`. `--set demo` (default, no key) or `--set eval` (needs a key). |
| `scripts\translations_review.py` | Regenerates `translations-review.md`, the side-by-side table of every English, Hindi and Marathi string. |
| `scripts\secrets_scan.py` | Checks every commit and the working tree for API keys, tokens, `.env` files and the exact values in your `.env`. Prints file names and commit hashes only. |
| `python -m backend.image_quality` | Sharpness and contrast of every synthetic document. |

## API

Every path below is served under `/api` (for example `GET /api/status`). The unprefixed paths shown here still answer too, hidden from `/docs`.

| Method | Path | Returns |
|---|---|---|
| `GET` | `/health` | Liveness, database check (reports an outdated schema), profile count |
| `GET` | `/status` | Provider and model, live or cached extraction, whether a key is set (never the key), cutoff, explanations on or off, public-demo flags, upload limits (never the PIN) |
| `GET` | `/demo-documents`, `/demo-documents/{case}/{file}` | The 16 synthetic sample documents, whether each has a cached reading, and the images |
| `POST` | `/demo-pin` | Checks the `X-Demo-Pin` header (rate-limited) |
| `POST`, `GET`, `DELETE` | `/officer/session` | Sign in (`{name, pin}`, rate-limited; sets the session cookie and returns a bearer token), who is signed in, sign out |
| `GET` | `/profiles`, `/profiles/{id}` | Profiles (visitors see the demo profiles and their own; officers see all); documents with image quality, extraction details, `image_url`, `issuer_check`, and facts with checks and flag reasons. A private profile needs its `X-Profile-Token` or an officer. |
| `POST` | `/profiles/{id}/documents` | Multipart `document_type` and `file` (PNG or JPG, at most 3 MB). Keeps the original, extracts, validates, cross-checks; returns facts, statuses, `extraction_source`, `image_url`, `issuer_check` and, for a new profile, its `profile_token` (only this once). Rate-limited. |
| `GET` | `/documents/{id}/image` | The original image, for an officer or the profile's owner |
| `POST` | `/profiles/{id}/applications` | `{"scheme_id": ...}`. New decision with rule outcomes, source facts, reasons and `possible_schemes`. Refused (409) while awaiting or after an officer decision. |
| `GET` | `/profiles/{id}/applications` | The profile's applications with status and latest decision |
| `GET` | `/officer/queue` | Signed-in officer only. Applications with status (awaiting officer decision first) and the suggested verdict. `?verdict=` filters. |
| `GET` | `/officer/cases/{id}` | Signed-in officer only. Case detail: decision on record, suggestion, conflicts side by side, unresolved flags, image quality, approval blockers |
| `POST` | `/officer/cases/{id}/evidence` | `{fact_id, resolution, reason, officer}`. Returns the new suggestion; records no decision. Signed-in officer only. |
| `POST` | `/officer/cases/{id}/decision` | `{action, verdict, reason, officer}`, where `action` is approve, reject or override. New officer decision. Signed-in officer only. |
| `GET` | `/applications/{id}/audit` | Plain-language audit history with actor and timestamp (an officer, or the profile's owner) |

## Seed cases and documents

`backend/seed.py` is the single source of truth. `scripts\make_documents.py` renders each seed document as a watermarked image in `data/documents/<case>/`, with test-only manifests. Seeded profiles load these values directly, so no extraction runs for them; their facts show "seed fixture".

| Profile | Scholarship | Fee waiver | What it shows |
|---|---|---|---|
| `seed-approve` | approve | approve | Name variants with initials still match |
| `seed-reject-income` | reject | reject | Income above both limits |
| `seed-below-marks` | reject | approve | Fails on marks only (52%); the fee waiver is offered with no re-upload |
| `seed-name-mismatch` | review | review | Income certificate says "Ishan Rau", the others "Ishan Rao" |
| `seed-low-confidence` | review | approve | Blurry, low-contrast marksheet; the fee waiver needs no marks |

`data/documents/prompt-injection/` holds the below-marks marksheet with a hidden instruction to AI systems, for the injection tests.

## Configuration

Nothing needs configuring for the demo. To change a setting, use `.env` (copy it from `.env.example`) or a shell variable such as `$env:NAME="value"`, which overrides `.env`:

| Variable | Default | Meaning |
|---|---|---|
| `GEMINI_API_KEY` | (none) | Free key from Google AI Studio. Without it, uploads other than the cached demo documents go to officer review. |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | `scripts\list_models.py` lists the models your key can use |
| `EXTRACTION_USE_CACHE` | off; `serve.py` turns it on when no key is set | `1` (recommended for evaluators) answers the demo documents from `data/cache/` (results of real runs); other uploads still call the model |
| `EXPLANATIONS_ENABLED` | `0` | `1` adds generated explanations (extra API calls) |
| `EXTRACTION_PROVIDER` | `gemini` | `anthropic` switches to Anthropic's paid API (`ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`) |
| `VERIFY_ONCE_DB` | `data/verifyonce.db` | SQLite path or SQLAlchemy URL |
| `VERIFY_ONCE_CONFIDENCE_CUTOFF` | `0.85` | Models report coarse confidences (0.8, 0.9, 1.0); a bare 0.8 does not pass |
| `PUBLIC_DEMO` | `0` | `1` for a public website: cache by default, sample uploads only unless an officer |
| `OFFICER_PIN` (or `DEMO_PIN`) | (none; `serve.py` makes one per run) | The officer PIN for signing in. Set it in the environment only; it is never shown |
| `SESSION_SECRET` | random per start | Signs officer sessions. Set it to keep officers signed in across restarts |
| `VERIFY_ONCE_UPLOADS` | `data/uploads` | Where original document images are kept |
| `CORS_ORIGINS` | (none) | Comma-separated extra origins allowed to call the API. Empty means same origin only |
| `RATE_LIMIT_UPLOADS_PER_MINUTE` | `10` | Per IP address |
| `RATE_LIMIT_APPLICATIONS_PER_MINUTE` | `30` | Per IP address |
| `TRUSTED_PROXIES` | (none: only this machine) | Proxies whose `X-Forwarded-For` is trusted for the visitor's address. `render` = Render's private network and Cloudflare's published ranges, or a comma-separated list of addresses and networks. `*` is refused |
| `PORT` | `8000` | Port for `serve.py` when `--port` is not given (hosting platforms set it) |
| `API_BASE_URL` | `http://127.0.0.1:8000` | Where the legacy Streamlit UI finds the API |

There are no database migrations. After pulling a change to the data model, run `scripts\demo_reset.py`; preflight reports an outdated database.

## Licence

MIT: see [LICENSE](LICENSE). The bundled fonts, Source Sans 3 and Noto Sans Devanagari, are under the SIL Open Font License 1.1 (`web/public/licenses/`). Security reports: see [SECURITY.md](SECURITY.md).
