import argparse
import json
import os
import sys
import time
from pathlib import Path

STUDIO_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(STUDIO_ROOT))
sys.path.insert(0, str(STUDIO_ROOT / 'agents' / 'downloader'))
sys.path.insert(0, str(STUDIO_ROOT / 'agents' / 'shared'))

import fetch

PROJECT = "napoleon_life"
PROJ_DIR = STUDIO_ROOT / "projects" / PROJECT
REQUESTS_FILE = PROJ_DIR / "assets" / "requests.json"
INDEX_FILE = PROJ_DIR / "assets" / "index.json"

upgrades = [
    {
        "id": "r045",
        "name": "josephine_empress_gerard",
        "url": "https://commons.wikimedia.org/wiki/File:Baron_Fran%C3%A7ois_G%C3%A9rard_-_Jos%C3%A9phine_in_coronation_costume_-_Google_Art_Project.jpg",
        "shows": "Baron François Gérard, Empress Joséphine in coronation costume, Musée national du Château de Fontainebleau / Google Art Project",
        "kind": "image"
    },
    {
        "id": "r129",
        "name": "treaty_of_amiens_1802_document",
        "url": "https://commons.wikimedia.org/wiki/File:Tratado_de_Amiens._Fragata_Mercedes%2C_exposici%C3%B3n_2015._MARQ.jpg",
        "shows": "The definitive Treaty of Amiens, signed 25-27 March 1802, official treaty document exhibition photograph",
        "kind": "document"
    },
    {
        "id": "r177",
        "name": "jena_auerstedt_map",
        "url": "https://commons.wikimedia.org/wiki/File:Battle_of_Jena-Auerstedt_-_Map01.jpg",
        "shows": "Military operational plan of the twin battles of Jena and Auerstedt, 14 October 1806",
        "kind": "map"
    },
    {
        "id": "r315",
        "name": "retour_des_cendres_belle_poule_1840",
        "url": "https://commons.wikimedia.org/wiki/File:Belle-poule-napoleon-morel-fatio.jpg",
        "shows": "Antoine Léon Morel-Fatio, The frigate La Belle Poule bringing the remains of Emperor Napoleon to Cherbourg, December 1840",
        "kind": "image"
    }
]

def sync_requests():
    req_data = json.loads(REQUESTS_FILE.read_text(encoding='utf-8'))
    idx_data = json.loads(INDEX_FILE.read_text(encoding='utf-8'))
    indexed = {Path(a['file']).stem: a['file'] for a in idx_data.get('assets', [])}
    changed = False
    for r in req_data.get('requests', []):
        if r['name'] in indexed and (r.get('status') != 'downloaded' or r.get('file') != indexed[r['name']]):
            r['status'] = 'downloaded'
            r['file'] = indexed[r['name']]
            changed = True
    if changed:
        REQUESTS_FILE.write_text(json.dumps(req_data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')

for item in upgrades:
    dest_subdir = fetch.KIND_DIRS.get(item['kind'], 'other')
    for old_f in (PROJ_DIR / 'assets' / dest_subdir).glob(f"{item['name']}.*"):
        old_f.unlink()
        print(f"Removed old {old_f.name}")
    print(f"Upgrading {item['id']}: {item['name']}...")
    ns = argparse.Namespace(
        cmd='get',
        project=PROJECT,
        url=item['url'],
        name=item['name'],
        kind=item['kind'],
        title=None,
        shows=item['shows'],
        source=None,
        license=None,
        credit=None,
        request=item['id'],
        by='downloader'
    )
    try:
        fetch.cmd_get(ns)
        print(f"  -> SUCCESS: {item['name']}")
    except Exception as e:
        print(f"  -> ERROR: {e}")
    time.sleep(1.5)

sync_requests()
print("Upgrades complete!")
