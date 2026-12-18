"""The original document images, kept so an officer can look at the source of every fact.

An upload is stored once, named by its SHA-256 (``<UPLOADS_DIR>/<sha256>.png`` or ``.jpg``),
so the same file uploaded twice is stored once, and the database only holds the hash it
already recorded. A demo applicant's document points at the synthetic sample image it
was rendered from (``data/documents/<case>/<type>.png``), found by the same hash.

Images are served only to someone allowed to read the profile (see ``backend.auth``).
The demo stores synthetic images only; a real deployment would also need encryption at
rest and a retention period.
"""

from __future__ import annotations

import hashlib
import os
import tempfile
from pathlib import Path

from backend.demo_assets import DOCUMENTS_DIR

SUFFIXES = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg"}


def sha256_of(content: bytes) -> str:
    return hashlib.sha256(content).hexdigest()


def _suffix(content: bytes) -> str:
    if content.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if content.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    raise ValueError("Only PNG or JPG images are stored")


class ImageStore:
    def __init__(self, root: Path, samples_root: Path = DOCUMENTS_DIR) -> None:
        self.root = Path(root)
        self.samples_root = Path(samples_root)
        self._samples: dict[str, Path] | None = None

    def save(self, content: bytes) -> str:
        """Store the image (once per content) and return its SHA-256."""
        sha = sha256_of(content)
        target = self.root / f"{sha}{_suffix(content)}"
        if not target.exists():
            self.root.mkdir(parents=True, exist_ok=True)
            fd, tmp = tempfile.mkstemp(dir=self.root, suffix=".part")
            try:
                with os.fdopen(fd, "wb") as handle:
                    handle.write(content)
                os.replace(tmp, target)
            finally:
                if os.path.exists(tmp):
                    os.unlink(tmp)
        return sha

    def _sample_index(self) -> dict[str, Path]:
        if self._samples is None:
            self._samples = {}
            if self.samples_root.is_dir():
                for path in sorted(self.samples_root.glob("*/*")):
                    if path.suffix.lower() in SUFFIXES:
                        self._samples.setdefault(sha256_of(path.read_bytes()), path)
        return self._samples

    def find(self, sha256: str | None) -> Path | None:
        """The stored image for this hash: an upload first, then a demo sample image."""
        if not sha256 or len(sha256) != 64 or any(c not in "0123456789abcdef" for c in sha256):
            return None
        for suffix in (".png", ".jpg"):
            path = self.root / f"{sha256}{suffix}"
            if path.is_file():
                return path
        return self._sample_index().get(sha256)

    @staticmethod
    def media_type(path: Path) -> str:
        return SUFFIXES.get(path.suffix.lower(), "application/octet-stream")
