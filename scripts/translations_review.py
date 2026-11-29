"""Write translations-review.md: every Hindi and Marathi string next to its English text.

    .venv\\Scripts\\python.exe scripts\\translations_review.py

The source of truth is web/public/locales/{en,hi,mr}.json. A test checks that the
review file matches them, so re-run this script after editing a translation.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
LOCALES = REPO_ROOT / "web" / "public" / "locales"
OUTPUT = REPO_ROOT / "translations-review.md"

SECTIONS = [
    ("chrome.", "Page frame: notice, header, utility bar"),
    ("nav.", "Main navigation"),
    ("footer.", "Footer"),
    ("status.", "System status line"),
    ("ui.", "Common interface text"),
    ("i18n.", "Translation notes"),
    ("verdict.", "Verdicts"),
    ("fact.", "Fact statuses"),
    ("appStatus.", "Application statuses"),
    ("field.", "Field names"),
    ("doc.", "Document names"),
    ("value.", "Values"),
    ("quality.", "Image quality"),
    ("actor.", "Who did something"),
    ("date.", "Dates and times"),
    ("applicant.", "Applicant names"),
    ("facts.", "Facts table"),
    ("rules.", "Rules table"),
    ("issue.", "Evidence problems (short labels)"),
    ("explain.", "Explanations"),
    ("decision.", "Decision panel"),
    ("possible.", "You may qualify for"),
    ("home.", "Home page"),
    ("citizen.", "Citizen services"),
    ("picker.", "Profile picker"),
    ("upload.", "Upload documents"),
    ("outcome.", "Upload result"),
    ("apply.", "Apply for schemes"),
    ("track.", "Track your applications"),
    ("how.", "How it works"),
    ("limit.", "Limitations and responsible use"),
    ("help.", "Help and FAQs"),
    ("a11y.", "Accessibility statement"),
    ("privacy.", "Privacy and responsible use"),
    ("terms.", "Terms of use"),
    ("contact.", "Contact"),
    ("sitemap.", "Sitemap"),
    ("notFound.", "Page not found"),
    ("scheme.", "Scheme names and descriptions"),
    ("scenario.", "Demo applicant scenarios"),
    ("msg.", "Backend sentences (templates filled with the backend's values)"),
]


def load(lang: str) -> dict[str, str]:
    return json.loads((LOCALES / f"{lang}.json").read_text(encoding="utf-8"))


def cell(text: str) -> str:
    return text.replace("|", "\\|").replace("\n", " ")


def render() -> str:
    en, hi, mr = load("en"), load("hi"), load("mr")
    lines = [
        "# Hindi and Marathi translations: review",
        "",
        "Every string of the citizen-facing website, in English, Hindi and Marathi, for proofreading.",
        "Generated from `web/public/locales/*.json` by `scripts/translations_review.py`; edit the JSON files, not this file.",
        "",
        "How to read it:",
        "",
        "- `{name}` is a value filled in on the page (a scheme name, an amount, a date part). Keep it as is.",
        "- `<b>…</b>` is bold text; other `<tag>…</tag>` pairs (such as `<help>…</help>`) are links. Translate the words between the tags.",
        "- `<req>*</req>` is the red required-field star.",
        "- Rows under *Backend sentences* are templates. The website recognises the backend's English sentence (the English column),",
        "  then fills the same values into the Hindi or Marathi template. A sentence with no template stays in English.",
        "- Kept in English on purpose: the officer console, case histories, rule IDs, profile IDs, the `live`, `cache` and",
        "  `seed fixture` badges, and model names.",
        "",
        f"{len(en)} strings in each language.",
        "",
    ]
    done: set[str] = set()
    for prefix, title in SECTIONS:
        keys = [k for k in en if k.startswith(prefix) and k not in done]
        if not keys:
            continue
        lines += [f"## {title}", "", "| Key | English | Hindi | Marathi |", "|---|---|---|---|"]
        for key in keys:
            lines.append(f"| `{key}` | {cell(en[key])} | {cell(hi.get(key, '**MISSING**'))} | {cell(mr.get(key, '**MISSING**'))} |")
            done.add(key)
        lines.append("")
    rest = [k for k in en if k not in done]
    if rest:
        lines += ["## Other", "", "| Key | English | Hindi | Marathi |", "|---|---|---|---|"]
        lines += [f"| `{k}` | {cell(en[k])} | {cell(hi.get(k, '**MISSING**'))} | {cell(mr.get(k, '**MISSING**'))} |" for k in rest]
        lines.append("")
    return "\n".join(lines)


def main() -> int:
    OUTPUT.write_text(render(), encoding="utf-8")
    sys.stdout.reconfigure(encoding="utf-8")
    print(f"Wrote {OUTPUT.name}: {len(load('en'))} strings in English, Hindi and Marathi.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
