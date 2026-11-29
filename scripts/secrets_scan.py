"""Scan the whole git history and the working tree for secrets. Prints locations only.

    .venv\\Scripts\\python.exe scripts\\secrets_scan.py
    .venv\\Scripts\\python.exe scripts\\secrets_scan.py --also data\\cache web\\dist   # ignored folders too

Looks in every commit reachable from any branch or tag, and in the working tree, for:
  * key and token shapes (Google, Anthropic, OpenAI, GitHub, AWS, Slack, private keys);
  * KEY= / TOKEN= / PIN= style assignments with a value (known test placeholders are labelled);
  * the exact values of GEMINI_API_KEY, ANTHROPIC_API_KEY and DEMO_PIN, read the same way
    the app reads them (environment, then .env), held in memory and never printed;
  * committed .env-style files (.env, .env.*, *.env except .env.example) and key files.

Output is file paths and commit hashes only, never the matching text. Exit code 1 if
anything needs a look.
"""

from __future__ import annotations

import argparse
import os
import re
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT))

SHAPES = {
    "google-api-key": rb"AIza[0-9A-Za-z_\-]{35}",
    "anthropic-key": rb"sk-ant-[0-9A-Za-z_\-]{20,}",
    "openai-key": rb"\bsk-(?:proj-)?[A-Za-z0-9]{32,}",
    "github-token": rb"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})",
    "aws-access-key": rb"\bAKIA[0-9A-Z]{16}\b",
    "slack-token": rb"\bxox[abprs]-[A-Za-z0-9-]{10,}",
    "private-key": rb"-----BEGIN [A-Z ]*PRIVATE KEY-----",
}
ASSIGNMENT = re.compile(
    rb"(?i)\b([A-Z0-9_]*(?:API_KEY|SECRET|TOKEN|PASSWORD|DEMO_PIN))\b[ \t]*[=:][ \t]*(['\"]?)([A-Za-z0-9_\-./+]{6,})"
)
# A bare lower-case name after "=" is a variable or attribute in code (api_key=api_key,
# self._api_key = settings.x), not a literal secret.
CODE_NAME = re.compile(rb"^[a-z_][a-z0-9_]*(\.[a-z_][a-z0-9_]*)*$")
# Values that appear on purpose in tests and docs; reported as placeholders, not secrets.
PLACEHOLDERS = {b"test-key", b"test-pin-4821", b"placeholder-test-value-not-a-key", b"anything", b"guess", b"nope",
                b"wrong-guess", b"choose", b"settings.demo_pin", b"os.environ.get", b"Settings", b"None"}
BAD_NAMES = re.compile(r"(^|/)(\.env(\..*)?|[^/]*\.env|id_rsa|id_ed25519|[^/]*\.pem|[^/]*\.p12|[^/]*\.pfx)$")
ALLOWED_NAMES = {".env.example"}


def git(*args: str, input_bytes: bytes | None = None) -> bytes:
    return subprocess.run(["git", *args], cwd=REPO_ROOT, input=input_bytes, capture_output=True, check=True).stdout


def exact_values() -> list[tuple[str, bytes]]:
    """The real secrets, read like the app reads them. Never printed."""
    from backend.config import load_env_file  # noqa: PLC0415

    load_env_file()
    values = []
    for name in ("GEMINI_API_KEY", "ANTHROPIC_API_KEY", "DEMO_PIN"):
        value = (os.environ.get(name) or "").strip()
        if len(value) >= 4:
            values.append((name, value.encode()))
    extra = os.environ.get("SECRETS_SCAN_EXTRA_FILE")  # optional file of more values, one per line
    if extra and Path(extra).is_file():
        for i, line in enumerate(Path(extra).read_text(encoding="utf-8").splitlines()):
            if len(line.strip()) >= 4:
                values.append((f"extra-value-{i + 1}", line.strip().encode()))
    return values


def scan_blob(content: bytes, secrets: list[tuple[str, bytes]]) -> list[str]:
    findings = []
    for label, pattern in SHAPES.items():
        if re.search(pattern, content):
            findings.append(label)
    for name, value in secrets:
        if value in content:
            findings.append(f"exact value of {name}")
    for m in ASSIGNMENT.finditer(content):
        quoted, value = m.group(2), m.group(3)
        if value in PLACEHOLDERS or value.startswith((b"os.environ", b"settings.", b"Settings", b"field(")):
            continue
        if not quoted and CODE_NAME.match(value):
            continue  # a variable name, not a literal
        if re.fullmatch(rb"[A-Z_][A-Z0-9_]*", value) or not re.search(rb"[A-Za-z0-9]{20,}", value):
            continue  # a constant's name, or too short to be a real key (test placeholders)
        findings.append(f"assignment {m.group(1).decode(errors='replace')}=<literal value>")
    return sorted(set(findings))


def history(secrets) -> tuple[list[str], int, int]:
    commits = git("rev-list", "--all").decode().split()
    blob_paths: dict[str, set[tuple[str, str]]] = {}
    bad_files: list[str] = []
    for commit in commits:
        for entry in git("ls-tree", "-r", "-z", commit).split(b"\0"):
            if not entry:
                continue
            meta, path = entry.split(b"\t", 1)
            _mode, kind, sha = meta.split()
            path_s = path.decode("utf-8", errors="replace")
            if BAD_NAMES.search(path_s) and Path(path_s).name not in ALLOWED_NAMES:
                bad_files.append(f"{commit[:10]}  {path_s}  (committed secret-style file)")
            if kind == b"blob":
                blob_paths.setdefault(sha.decode(), set()).add((commit, path_s))
    lines = sorted(set(bad_files))
    shas = list(blob_paths)
    out = git("cat-file", "--batch", input_bytes="".join(f"{s}\n" for s in shas).encode())
    pos = 0
    for sha in shas:
        header_end = out.index(b"\n", pos)
        size = int(out[pos:header_end].split()[2])
        content = out[header_end + 1: header_end + 1 + size]
        pos = header_end + 1 + size + 1
        findings = scan_blob(content, secrets)
        for commit, path in sorted(blob_paths[sha]):
            for f in findings:
                lines.append(f"{commit[:10]}  {path}  ({f})")
    return sorted(set(lines)), len(commits), len(shas)


def working_tree(secrets, also: list[str]) -> tuple[list[str], list[str], int]:
    files = git("ls-files", "-co", "--exclude-standard", "-z").decode().split("\0")
    for folder in also:
        files += [str(p.relative_to(REPO_ROOT)).replace("\\", "/") for p in (REPO_ROOT / folder).rglob("*") if p.is_file()]
    files = sorted({f for f in files if f})
    lines = []
    for f in files:
        path = REPO_ROOT / f
        if not path.is_file():
            continue
        if BAD_NAMES.search(f) and Path(f).name not in ALLOWED_NAMES:
            lines.append(f"{f}  (secret-style file that git would add)")
        for finding in scan_blob(path.read_bytes(), secrets):
            lines.append(f"{f}  ({finding})")
    ignored_env = [p.name for p in REPO_ROOT.iterdir() if p.is_file() and BAD_NAMES.search(p.name) and p.name not in ALLOWED_NAMES]
    return lines, ignored_env, len(files)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--also", nargs="*", default=[], help="ignored folders to scan too (e.g. data/cache web/dist)")
    args = parser.parse_args(argv)
    sys.stdout.reconfigure(encoding="utf-8")

    secrets = exact_values()
    print(f"Exact values checked: {', '.join(n for n, _ in secrets) or 'none set'} (values not shown)")
    hist, n_commits, n_blobs = history(secrets)
    print(f"\nGit history: {n_commits} commits from all branches and tags, {n_blobs} distinct files")
    print("\n".join(f"  {line}" for line in hist) if hist else "  nothing found")
    tree, ignored_env, n_files = working_tree(secrets, [a.replace("\\", "/") for a in args.also])
    print(f"\nWorking tree: {n_files} files git tracks or would add{', plus ' + ', '.join(args.also) if args.also else ''}")
    print("\n".join(f"  {line}" for line in tree) if tree else "  nothing found")
    if ignored_env:
        print(f"\nIgnored local secret files present (git-ignored, never committed): {', '.join(ignored_env)}")
    return 1 if hist or tree else 0


if __name__ == "__main__":
    raise SystemExit(main())
