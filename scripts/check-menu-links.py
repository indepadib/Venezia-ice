#!/usr/bin/env python3
"""Static smoke check of the public menu directory; no network or dependencies."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import sys

ROOT = Path(__file__).resolve().parents[1]

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = []
    def handle_starttag(self, tag, attrs):
        if tag == "a":
            href = dict(attrs).get("href", "")
            u = urlsplit(href)
            if not u.scheme and not u.netloc and u.path:
                self.paths.append(u.path)

def exact_exists(relative):
    current = ROOT
    for part in Path(relative).parts:
        if part in (".", "..") or not current.is_dir():
            return False
        if part not in {entry.name for entry in current.iterdir()}:
            return False
        current = current / part
    return current.is_file()

parser = Links()
parser.feed((ROOT / "points-de-vente.html").read_text(encoding="utf-8"))
failed = []
for path in parser.paths:
    relative = path.lstrip("/")
    if not relative or path.endswith("/"):
        relative += "index.html"
    if not exact_exists(relative):
        failed.append(path)
if not parser.paths:
    failed.append("No local menu links found")
if len(parser.paths) != len(set(parser.paths)):
    failed.append("Duplicate menu links")
if failed:
    print("FAIL:", *failed, sep="\n")
    sys.exit(1)
print(f"PASS: {len(parser.paths)} local menu links (case-sensitive).")
