#!/usr/bin/env python3
"""Generate or check the customer preview; no network, dependencies, or scheduled jobs."""
import argparse
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
def load(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))
def require(condition, message):
    if not condition:
        raise SystemExit("FAIL: " + message)
def indexed(rows, label):
    result = {r["id"]: r for r in rows}
    require(len(result) == len(rows), "duplicate " + label)
    return result
def valid_price(value):
    return type(value) in (int, float) and math.isfinite(value) and value >= 0

def compile_preview(master, books):
    require(master["currency"] == books["currency"] == "MAD", "currency")
    require(master["schemaVersion"] == books["schemaVersion"] == 1, "schema")
    products = indexed(master["products"], "product")
    categories = indexed(master["categories"], "category")
    sections = indexed(master["sections"], "section")
    indexed(books["stores"], "store")
    for c in categories.values():
        require(c["sectionId"] in sections, "unknown section " + c["id"])
    for p in products.values():
        require(p["categoryId"] in categories and bool(p["name"]) and isinstance(p["description"], str), "invalid product " + p["id"])
    public = {p["id"]: p for p in products.values()
              if categories[p["categoryId"]]["sectionId"] != "personnel"}
    stores = []
    for store in books["stores"]:
        listings = store["listings"]
        require(set(listings) == set(products), "listing coverage " + store["id"])
        prices = {}
        for pid, listing in listings.items():
            price, visible = listing["price"], listing["visible"]
            require(type(visible) is bool and (price is None or valid_price(price)), "invalid listing " + store["id"] + "/" + pid)
            require(not visible or price is not None, "visible without price " + pid)
            if visible and pid in public:
                prices[pid] = price
        stores.append({**{k: store[k] for k in ("id", "name", "menuPath")}, "prices": prices})
    return {
        "schemaVersion": 1, "currency": "MAD",
        "sections": [s for s in sections.values() if s["id"] != "personnel"],
        "categories": [c for c in categories.values() if c["sectionId"] != "personnel"],
        "products": [{**{k: p[k] for k in ("id", "categoryId", "name", "description")}, **({"tech": {k: p["tech"].get(k) or "" for k in ("composition", "contains", "allergens", "source")}} if p.get("tech") and p.get("contentStatus") != "legacy-needs-review" else {}), **({"badge": p["badge"]} if p.get("badge") in ("recommended", "new", "signature") or p.get("badge") == "top" and (p.get("badgeSource") or "").strip() else {}), **({"image": p["image"]} if p.get("imageStatus") == "approved-source" and p.get("image", "").startswith("/Menu-Maarif/Images/") else {})} for p in public.values()],
        "stores": stores,
    }

def verify_maarif(preview):
    ref = load("data/catalogs/maarif/reference-assortment.json")
    source = {i["id"]: i for c in ref["categories"] for i in c["items"]}
    products = indexed(preview["products"], "public product")
    prices = next(s["prices"] for s in preview["stores"] if s["id"] == "maarif")
    require(set(prices) == set(source), "Maârif assortment differs from reference")
    for pid, item in source.items():
        require(prices[pid] == item["price"], "Maârif price " + pid)
        require(products[pid]["name"] == item["name"] and products[pid]["description"] == item["description"], "Maârif content " + pid)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="check that the saved preview matches current source data")
    parser.add_argument("--check-reference", action="store_true", help="check initial Maârif baseline; use for migration, not after approved updates")
    args = parser.parse_args()
    preview = compile_preview(load("data/catalogs/master.json"), load("data/catalogs/store-pricebooks.json"))
    if args.check_reference:
        verify_maarif(preview)
    target = ROOT / "data/previews/network-menu.json"
    if args.check:
        require(target.exists() and json.loads(target.read_text(encoding="utf-8")) == preview, "stale preview; rebuild")
    else:
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(json.dumps(preview, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print("PASS:", len(preview["products"]), "customer products,", len(preview["stores"]), "stores")
    for store in preview["stores"]:
        print(store["id"], len(store["prices"]), "visible")
if __name__ == "__main__":
    main()
