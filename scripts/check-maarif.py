#!/usr/bin/env python3
"""Validate the checked-in Maârif reference, pricebook, and exact Git asset bytes."""
import hashlib
import json
import sys
from pathlib import Path
root = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]
def load(p):
    return json.loads((root/p).read_text(encoding="utf-8"))
def require(condition, message):
    if not condition:
        raise SystemExit("FAIL: "+message)
reference = load("data/catalogs/maarif/reference-assortment.json")
manifest = load("data/catalogs/maarif/asset-manifest.json")
master = load("data/catalogs/master.json")
books = load("data/catalogs/store-pricebooks.json")
items = [i for c in reference["categories"] for i in c["items"]]
expected = {i["id"]: i for i in items}
products = {p["id"]: p for p in master["products"]}
images = {p["id"]: p for p in manifest["products"]}
store = next(s for s in books["stores"] if s["id"]=="maarif")
visible = {pid:l["price"] for pid,l in store["listings"].items() if l["visible"]}
require(len(items)==len(expected)==175 and len(reference["sections"])==9, "reference assortment")
require(len(images)==len(manifest["products"])==175 and set(images)==set(expected), "manifest coverage")
require(set(visible)==set(expected), "visible assortment")
for pid,item in expected.items():
    p = products[pid]
    require(visible[pid]==item["price"], "price "+pid)
    require(p["name"]==item["name"] and p["description"]==item["description"] and bool(p.get("tech")), "content "+pid)
    require(p.get("imageStatus")=="approved-source" and p.get("image")==images[pid]["image"], "image mapping "+pid)
    require(p["image"].lstrip("/") in manifest["assets"], "untracked image "+pid)
for rel,expected_sha in manifest["assets"].items():
    path=(root/rel).resolve()
    require(path.is_relative_to(root/"Menu-Maarif") and path.is_file(), "missing or unsafe asset "+rel)
    data=path.read_bytes()
    sha=hashlib.sha1(b"blob "+str(len(data)).encode()+b"\0"+data).hexdigest()
    require(sha==expected_sha, "asset bytes differ "+rel)
print(f"PASS: {len(expected)} Maârif references, prices, descriptions, technical sheets; {len(manifest['assets'])} exact Git asset hashes.")
