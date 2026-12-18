"""Run the whole app with one command: serve the website and the API.

    .venv\\Scripts\\python.exe scripts\\serve.py              # http://127.0.0.1:8000 (or $PORT)
    .venv\\Scripts\\python.exe scripts\\serve.py --port 8080
    .venv\\Scripts\\python.exe scripts\\serve.py --build      # force a fresh website build (needs Node)
    .venv\\Scripts\\python.exe scripts\\serve.py --no-build   # serve whatever web\\dist holds
    .venv\\Scripts\\python.exe scripts\\serve.py --build-only # rebuild the website, then exit

Node is optional. The built website is committed in web\\dist, together with a hash of
the sources it was built from (web\\dist\\.source-hash). The site is rebuilt only when
Node is installed and the sources no longer match that hash; without Node the committed
build is served as it is.

With no API key for the selected provider and EXTRACTION_USE_CACHE unset, this turns on
EXTRACTION_USE_CACHE=1, so the synthetic demo documents are read from the committed
model readings in data\\cache. Settings come from the environment and .env as usual;
nothing secret is printed.

Behind a hosting proxy, set TRUSTED_PROXIES (for example TRUSTED_PROXIES=render) so each
visitor's own address is used for the rate limits. See backend\\web_safety.py.
"""

from __future__ import annotations

import argparse
import hashlib
import os
import secrets
import shutil
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT))

WEB = REPO_ROOT / "web"
SOURCES = ("src", "public", "index.html", "package.json", "package-lock.json", "vite.config.ts", "tsconfig.json")
HASH_FILE = ".source-hash"


def source_files(web: Path = WEB) -> list[Path]:
    files: list[Path] = []
    for name in SOURCES:
        path = web / name
        if path.is_file():
            files.append(path)
        elif path.is_dir():
            files.extend(p for p in path.rglob("*") if p.is_file())
    return sorted(files, key=lambda p: p.relative_to(web).as_posix())


def source_hash(web: Path = WEB) -> str:
    """A hash of the website sources. Line endings are normalised, so a Windows checkout
    (CRLF) and a macOS or Linux checkout (LF) of the same commit give the same hash."""
    digest = hashlib.sha256()
    for path in source_files(web):
        digest.update(path.relative_to(web).as_posix().encode() + b"\0")
        digest.update(path.read_bytes().replace(b"\r\n", b"\n") + b"\0")
    return digest.hexdigest()


def built_hash(web: Path = WEB) -> str | None:
    path = web / "dist" / HASH_FILE
    return path.read_text(encoding="utf-8").strip() if path.is_file() else None


def needs_build(web: Path = WEB) -> bool:
    """Whether web/dist is missing or was built from different sources."""
    return not (web / "dist" / "index.html").is_file() or built_hash(web) != source_hash(web)


def plan(web: Path = WEB, *, have_node: bool, force: bool = False, never: bool = False) -> str:
    """What to do before serving: "build", "serve", "serve-stale" (sources changed but there
    is no Node to rebuild), or "missing" (no build and no way to make one)."""
    built = (web / "dist" / "index.html").is_file()
    if never:
        return "serve" if built else "missing"
    if force:
        return "build" if have_node else "missing"
    if not needs_build(web):
        return "serve"
    if have_node:
        return "build"
    return "serve-stale" if built else "missing"


def build_website(web: Path = WEB) -> None:
    npm = shutil.which("npm")
    if npm is None:
        raise SystemExit("npm was not found. Install Node.js 20.19 or newer (free) to rebuild the website.")
    if not (web / "node_modules").is_dir():
        print("Installing website packages (npm ci)...", flush=True)
        subprocess.run([npm, "ci", "--no-audit", "--no-fund"], cwd=web, check=True)
    print("Building the website (npm run build)...", flush=True)
    subprocess.run([npm, "run", "build"], cwd=web, check=True)
    (web / "dist" / HASH_FILE).write_text(source_hash(web) + "\n", encoding="utf-8")


def use_cache_without_key() -> bool:
    """Turn on EXTRACTION_USE_CACHE for this run when no provider key is set and the variable
    is unset. Returns whether it did. Never reads out a key, only whether one is present."""
    from backend.config import Settings, load_env_file  # noqa: PLC0415

    load_env_file()
    if os.environ.get("EXTRACTION_USE_CACHE", "").strip():
        return False
    if Settings.from_env().provider_key_set:
        return False
    os.environ["EXTRACTION_USE_CACHE"] = "1"
    return True


def officer_pin_for_run() -> str | None:
    """Officers must sign in. With no OFFICER_PIN (or DEMO_PIN) set, make one for this run.

    Returns the new PIN so it can be shown in this window, or None when one was already set.
    Never touches a PIN that is set, and never prints one it did not make.
    """
    from backend.config import load_env_file  # noqa: PLC0415

    load_env_file()
    if (os.environ.get("OFFICER_PIN") or os.environ.get("DEMO_PIN") or "").strip():
        return None
    pin = "".join(secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(8))
    os.environ["OFFICER_PIN"] = pin
    return pin


def default_port() -> int:
    """The PORT environment variable (hosting platforms such as Render set it), else 8000."""
    value = os.environ.get("PORT", "").strip()
    return int(value) if value.isdigit() else 8000


def proxy_note(forwarded_allow_ips: str | None) -> str:
    if forwarded_allow_ips is None:
        return "forwarded headers are trusted only from this machine"
    return f"forwarded headers are trusted from {len(forwarded_allow_ips.split(','))} proxy networks (TRUSTED_PROXIES)"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--host", default="127.0.0.1", help="address to listen on (default 127.0.0.1)")
    parser.add_argument("--port", type=int, default=default_port(), help="port (default: $PORT, else 8000)")
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--build", action="store_true", help="always rebuild the website first (needs Node)")
    group.add_argument("--no-build", action="store_true", help="never build; serve web\\dist as it is")
    group.add_argument("--build-only", action="store_true", help="rebuild the website (needs Node), then exit")
    args = parser.parse_args(argv)

    step = plan(have_node=shutil.which("npm") is not None, force=args.build or args.build_only, never=args.no_build)
    if step == "build":
        try:
            build_website()
        except subprocess.CalledProcessError as exc:
            print(f"The website build failed (exit code {exc.returncode}). See the messages above.", file=sys.stderr)
            return 1
        if args.build_only:
            print("Website built in web\\dist. Commit web/dist together with your change to web/.")
            return 0
    elif step == "serve-stale":
        print("Note: the website sources changed since web\\dist was built, and Node.js is not installed, "
              "so the committed build is served. Install Node.js 20.19+ to rebuild.")
    elif step == "missing":
        if (WEB / "dist" / "index.html").is_file():
            print("Node.js (npm) was not found, so the website cannot be rebuilt. "
                  "Install Node.js 20.19+, or run without --build to serve the committed build.", file=sys.stderr)
        else:
            print("web\\dist has no built website and Node.js (npm) was not found to build one. "
                  "Restore it with: git checkout -- web/dist   or install Node.js 20.19+ and run with --build.",
                  file=sys.stderr)
        return 1
    else:
        current = "up to date with the sources" if not needs_build() else "the sources have changed since"
        print(f"Website: serving the build in web\\dist ({current}).")

    if use_cache_without_key():
        print("No API key is set, so EXTRACTION_USE_CACHE=1 for this run: the synthetic demo documents "
              "are read from data\\cache. Any other upload goes to officer review, marked as unread "
              "because no key is set.")

    new_pin = officer_pin_for_run()

    import uvicorn  # noqa: PLC0415  (imported late so --help works without the venv)

    from backend.config import Settings  # noqa: PLC0415
    from backend.web_safety import trusted_proxies  # noqa: PLC0415

    try:
        forwarded_allow_ips = trusted_proxies(os.environ.get("TRUSTED_PROXIES"))
    except ValueError as exc:
        print(exc, file=sys.stderr)
        return 1

    settings = Settings.from_env()
    mode = "cache first" if settings.extraction_use_cache else "live"
    print(f"VerifyOnce on http://{args.host}:{args.port}  (website at /, API at /api, docs at /docs)")
    print(f"Extraction: {settings.extraction_provider} / {settings.provider_model}, mode {mode}. "
          f"Provider key: {'set' if settings.provider_key_set else 'not set'}. "
          f"Public demo: {'on' if settings.public_demo else 'off'}. "
          f"Officer PIN: {'made for this run' if new_pin else 'set'}.")
    if new_pin:
        print(f"Officer PIN for this run: {new_pin}  (officers sign in with it; set OFFICER_PIN to choose your own)")
    print(f"Client addresses: {proxy_note(forwarded_allow_ips)}.", flush=True)
    # Rate limits are per visitor address. uvicorn takes it from X-Forwarded-For only when the
    # request comes from a trusted proxy, using the rightmost address that is not a proxy.
    uvicorn.run("backend.main:app", host=args.host, port=args.port,
                proxy_headers=True, forwarded_allow_ips=forwarded_allow_ips)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
