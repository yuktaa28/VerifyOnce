"""Generate the evaluation set: fictional applicants, three documents each, with ground truth.

    python scripts/make_eval_set.py                  # 20 applicants -> data/eval/ (git-ignored)
    python scripts/make_eval_set.py --applicants 40 --out some/dir

Answers the judges' point that extraction was tested on only three marksheets. Every
applicant gets an identity card, an income certificate and a marksheet, rendered by the
same code as the demo documents (scripts/make_documents.py), watermarked SYNTHETIC, with
fictional names and authorities only. The values a careful clerk would type from each
image are written to the case's manifest.json: that is the manual reference the model is
compared against (scripts/evaluate.py). Generation is seeded, so the set is reproducible.

Capture conditions, assigned in turn so each one appears across all document types:
* clean       - a flat, sharp scan (PNG)
* phone       - a phone photo: slightly tilted, soft focus, uneven light, JPEG
* low-contrast - a faded photocopy
* blurry      - a genuinely poor scan (the demo's blurry marksheet treatment)

Every fifth applicant has a one-letter typo in the name on the income certificate, so the
cross-document comparison can be measured too: those facts are expected to be flagged.
"""

from __future__ import annotations

import argparse
import json
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
sys.path.insert(0, str(Path(__file__).resolve().parent))

from PIL import Image, ImageEnhance, ImageFilter  # noqa: E402

from backend.config import REPO_ROOT  # noqa: E402
from backend.seed import SeedDocument  # noqa: E402
from make_documents import RENDERERS, WATERMARK, add_watermark, degrade, expected_values, marksheet  # noqa: E402

DEFAULT_OUT = REPO_ROOT / "data" / "eval"
CONDITIONS = ("clean", "phone", "low-contrast", "blurry")
FIRST = ("Aarav", "Diya", "Kabir", "Ananya", "Rohan", "Isha", "Vihaan", "Sneha", "Aditya", "Pooja", "Nikhil",
         "Kavita", "Siddharth", "Priya", "Manish", "Lakshmi", "Harsh", "Neha", "Omkar", "Riya", "Tanvi", "Yash")
LAST = ("Sharma", "Kulkarni", "Reddy", "Das", "Menon", "Joshi", "Bose", "Patel", "Nair", "Gupta", "Deshmukh",
        "Pillai", "Chauhan", "Rao", "Banerjee", "Shetty", "Mishra", "Gill", "Iyengar", "Pandey")
STATES = ("Maharashtra", "Karnataka", "Tamil Nadu", "Kerala", "Gujarat", "West Bengal", "Telangana",
          "Rajasthan", "Punjab", "Odisha", "Uttar Pradesh", "Madhya Pradesh")


def indian(amount: int) -> str:
    digits = str(amount)
    head, tail = digits[:-3], digits[-3:]
    groups = []
    while len(head) > 2:
        groups.insert(0, head[-2:])
        head = head[:-2]
    return ",".join(([head] if head else []) + groups + [tail]) if head or groups else tail


def typo(name: str, rng: random.Random) -> str:
    """Change one letter of the surname (e.g. Rao -> Rau), as a clerk's slip would."""
    first, last = name.rsplit(" ", 1)
    i = rng.randrange(1, len(last))
    vowels = "aeiou"
    letter = last[i].lower()
    swap = rng.choice([v for v in vowels if v != letter]) if letter in vowels else rng.choice("rstnlm".replace(letter, ""))
    return f"{first} {last[:i]}{swap}{last[i + 1:]}"


def applicant(n: int, rng: random.Random) -> dict:
    name = f"{rng.choice(FIRST)} {rng.choice(LAST)}"
    year, month, day = rng.randint(2003, 2008), rng.randint(1, 12), rng.randint(1, 28)
    return {
        "case": f"eval-{n:02d}",
        "name": name,
        "date_of_birth": f"{year}-{month:02d}-{day:02d}",
        "state": rng.choice(STATES),
        "id_last4": f"{rng.randint(0, 9999):04d}",
        "income": rng.randrange(80_000, 620_000, 5_000),
        "marks": round(rng.uniform(42, 97), rng.choice((0, 1))),
        "typo": n % 5 == 0,
    }


def documents(a: dict, rng: random.Random) -> list[SeedDocument]:
    income_name = typo(a["name"], rng) if a["typo"] else a["name"]
    marks = f"{a['marks']:g}%"
    return [
        SeedDocument("identity_card", {"name": (a["name"], 1.0), "date_of_birth": (a["date_of_birth"], 1.0),
                                       "state": (a["state"], 1.0), "id_last4": (f"XXXX XXXX {a['id_last4']}", 1.0)}),
        SeedDocument("income_certificate", {"name": (income_name, 1.0), "state": (a["state"], 1.0),
                                            "annual_income_inr": (indian(a["income"]), 1.0)}),
        SeedDocument("marksheet", {"name": (a["name"].upper() if rng.random() < 0.5 else a["name"], 1.0),
                                   "date_of_birth": (a["date_of_birth"], 1.0), "marks_percent": (marks, 1.0)}),
    ]


def phone_photo(image: Image.Image, rng: random.Random) -> Image.Image:
    """Slight tilt on a desk-coloured background, soft focus and light falling off to one side."""
    tilted = image.rotate(rng.uniform(-3.0, 3.0), resample=Image.Resampling.BICUBIC, expand=True,
                          fillcolor=(rng.randint(150, 190), rng.randint(140, 175), rng.randint(120, 150)))
    soft = tilted.filter(ImageFilter.GaussianBlur(rng.uniform(0.8, 1.3)))
    w, h = soft.size
    shade = Image.linear_gradient("L").rotate(rng.choice((0, 90, 180, 270))).resize((w, h))
    dark = ImageEnhance.Brightness(soft).enhance(0.72)
    return Image.composite(soft, dark, shade.point(lambda v: 140 + v * 115 // 255))


def faded(image: Image.Image) -> Image.Image:
    return ImageEnhance.Brightness(ImageEnhance.Contrast(image).enhance(0.45)).enhance(1.12)


def render(case: str, doc: SeedDocument, condition: str, rng: random.Random, folder: Path) -> dict:
    printed = {field: raw for field, (raw, _c) in doc.facts.items()}
    image = marksheet(case, printed) if doc.document_type == "marksheet" else RENDERERS[doc.document_type](case, printed)
    image = add_watermark(image)
    if condition == "clean":
        filename = f"{doc.document_type}.png"
        image.save(folder / filename, "PNG", optimize=True)
    else:
        if condition == "phone":
            image = phone_photo(image, rng)
        elif condition == "low-contrast":
            image = faded(image)
        else:
            image = degrade(image, f"{case}:{doc.document_type}")
        filename = f"{doc.document_type}.jpg"
        image.convert("RGB").save(folder / filename, "JPEG", quality=72 if condition == "phone" else 65)
    return {"file": filename, "document_type": doc.document_type, "condition": condition,
            "expected": expected_values(doc)}


def generate(out: Path, applicants: int, seed: int = 2026) -> list[Path]:
    rng = random.Random(seed)
    written, slot = [], 0
    for n in range(1, applicants + 1):
        a = applicant(n, rng)
        folder = out / a["case"]
        folder.mkdir(parents=True, exist_ok=True)
        docs = []
        for doc in documents(a, rng):
            docs.append(render(a["case"], doc, CONDITIONS[slot % len(CONDITIONS)], rng, folder))
            slot += 1
        manifest = {
            "case": a["case"],
            "purpose": "Ground truth (the values a careful clerk types from each image) for scripts/evaluate.py. "
                       "Never read by extraction and never sent to the model.",
            "watermark": WATERMARK,
            "name_typo_on_income_certificate": a["typo"],
            "documents": docs,
        }
        (folder / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        written += [folder / d["file"] for d in docs]
    return written


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    parser.add_argument("--applicants", type=int, default=20)
    args = parser.parse_args(argv)
    paths = generate(args.out, args.applicants)
    print(f"Wrote {len(paths)} documents for {args.applicants} applicants to {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
