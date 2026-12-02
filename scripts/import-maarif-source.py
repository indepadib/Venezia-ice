#!/usr/bin/env python3
"""Import exact approved Maârif content/assets into the shared catalogue from a source ZIP.
Run against a checkout of the Venezia development branch. Dry run by default.
"""
import argparse
import copy
import hashlib
import json
import re
import zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]
def require(ok, message):
    if not ok:
        raise SystemExit("FAIL: " + message)
def load(rel):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))
def dump(rel, obj):
    (ROOT / rel).write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("zip", type=Path)
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    master = load("data/catalogs/master.json")
    ref = load("data/catalogs/maarif/reference-assortment.json")
    expected = {p["id"]:p for c in ref["categories"] for p in c["items"]}
    products = {p["id"]:p for p in master["products"]}
    require(len(expected) == 175 and len(products) == len(master["products"]), "unexpected reference or duplicate IDs")
    updated = copy.deepcopy(master)
    target = {p["id"]:p for p in updated["products"]}
    assets = {}
    with zipfile.ZipFile(args.zip) as z:
        paths = [n for n in z.namelist() if not n.startswith("__MACOSX/") and n.endswith("Menu-Maarif/index.html")]
        require(len(paths) == 1, "one Maârif source HTML required")
        index = paths[0]
        prefix = index[:-len("index.html")]
        html = z.read(index).decode("utf-8")
        match = re.search(r"const INITIAL_DATA\s*=\s*", html)
        require(match is not None, "missing source catalogue")
        raw = json.JSONDecoder().raw_decode(html[match.end():])[0]
        rows = [p for s in raw["sections"] for c in s["categories"] for p in c["items"]]
        require(len(rows)==175 and {p["id"] for p in rows}==set(expected), "assortment mismatch")
        for p in rows:
            ref_item = expected[p["id"]]
            require(p["id"] in products, "product missing in master")
            require(all(p[k]==ref_item[k] for k in ("name","price","description","image")), "source mismatch "+p["id"])
            require(isinstance(p.get("tech"),dict), "missing technical sheet "+p["id"])
            path = p["image"]
            require(re.fullmatch(r"\./Images/[A-Za-z0-9_-]+/[A-Za-z0-9_-]+\.webp",path) is not None, "unsafe image path")
            rel = path[2:]
            data = z.read(prefix + rel)
            require(data[:4]==b"RIFF" and data[8:12]==b"WEBP", "invalid WebP "+rel)
            assets["Menu-Maarif/"+rel] = data
            target[p["id"]].update(name=p["name"],description=p["description"],barcode=p.get("barcode",""),image="/Menu-Maarif/"+rel,tech=p["tech"],contentStatus="reference-enriched",imageStatus="approved-source")
        # Copy only explicitly approved brand logo/favicon; Wi-Fi QR is location-specific.
        for rel in ("brand/venezia-logo.svg","brand/favicon.svg"):
            data=z.read(prefix+rel)
            require(b"<svg" in data[:1024] and b"<script" not in data.lower() and b"<!entity" not in data.lower(), "invalid brand asset")
            assets["Menu-Maarif/"+rel]=data
    require(len(assets)==175,"expected 173 distinct photos and 2 brand assets")
    manifest={"sourceZipSHA256":hashlib.sha256(args.zip.read_bytes()).hexdigest(),"products":len(rows),"assets":{rel:hashlib.sha256(data).hexdigest() for rel,data in sorted(assets.items())}}
    for rel in assets:
        p=ROOT / rel
        require(p.resolve().is_relative_to(ROOT.resolve()), "unsafe destination")
    if args.apply:
        for rel,data in assets.items():
            dest=ROOT / rel
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_bytes(data)
        dump("data/catalogs/master.json",updated)
        dump("data/catalogs/maarif/asset-manifest.json",manifest)
    print("PASS:",len(rows),"technical sheets,",len(assets)-2,"original product photos, 2 exact brand assets;","applied" if args.apply else "dry-run only")
    print("No pricebook changes. Rebuild preview after import.")
if __name__=="__main__":
    main()
