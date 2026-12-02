#!/usr/bin/env python3
"""Verify the Maârif release against its supplied reference CSVs and local assets."""
import csv
import hashlib
import json
import re
import sys
from pathlib import Path
from decimal import Decimal

root = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]
menu = root / 'Menu-Maarif'
html = (menu / 'index.html').read_text(encoding='utf-8')
start = re.search(r'const INITIAL_DATA\s*=\s*', html)
if not start:
    raise SystemExit('FAIL: catalogue INITIAL_DATA absent')
data = json.JSONDecoder().raw_decode(html[start.end():])[0]
items = [item for section in data['sections'] for category in section['categories'] for item in category['items']]
def read_csv(name):
    with (root / name).open(encoding='utf-8-sig', newline='') as file:
        return list(csv.DictReader(file, delimiter=';'))
prices = read_csv('PRIX_ALIGNES_MAARIF.csv')
records = read_csv('FICHES_PRODUITS_MAARIF.csv')
expected_prices = {row['Identifiant']: Decimal(row['Nouveau prix (MAD)'].replace(',', '.')) for row in prices}
errors = []
if len(items) != 175 or len(data['sections']) != 9:
    errors.append('Assortiment attendu: 175 produits, 9 univers')
ids = [item['id'] for item in items]
if len(ids) != len(set(ids)) or len(prices) != len(expected_prices) or set(ids) != set(expected_prices):
    errors.append('Identifiants dupliqués ou différents du CSV prix')
if len(records) != len(items):
    errors.append('Nombre de fiches différent')
for item in items:
    key = item['id']
    if Decimal(str(item['price'])) != expected_prices.get(key):
        errors.append(f'Prix: {key}')
    if not item.get('description') or not item.get('tech'):
        errors.append(f'Fiche vide: {key}')
    img = (menu / item.get('image', '')).resolve()
    if not img.is_relative_to(menu) or not img.is_file():
        errors.append(f'Image: {key}')
for item, record in zip(items, records):
    if item['name'] != record['Produit'] or item['description'] != record['Description']:
        errors.append(f'Description ou ordre: {item["id"]}')
for rel in ['modern.css', 'brand/venezia-logo.svg', 'brand/favicon.svg', 'brand/wifi-qr.svg']:
    if not (menu / rel).is_file():
        errors.append(f'Ressource: {rel}')
manifest = root / 'MAARIF_SOURCE_SHA256.txt'
if manifest.exists():
    for line in manifest.read_text(encoding='utf-8').splitlines():
        digest, rel = line.split('  ', 1)
        path = (root / rel).resolve()
        if not path.is_relative_to(root) or not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != digest:
            errors.append(f'Intégrité source: {rel}')
if errors:
    raise SystemExit('FAIL:\n' + '\n'.join(errors))
print(f'PASS: {len(items)} produits, {len(data["sections"])} univers, prix, descriptions, fiches et images vérifiés.')
if manifest.exists():
    print('PASS: intégrité SHA-256 de tous les fichiers de référence.')
