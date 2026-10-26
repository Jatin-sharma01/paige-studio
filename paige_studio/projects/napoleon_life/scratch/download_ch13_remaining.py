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

items = [
    {
        "id": "r256",
        "name": "allies_cross_rhine_blucher_1814",
        "url": "https://commons.wikimedia.org/wiki/File:Wilhelm_Camphausen,_Bl%C3%BCchers_Rhein%C3%BCbergang_bei_Kaub.jpg",
        "shows": "Wilhelm Camphausen, Blucher's Crossing of the Rhine at Kaub, New Year's Night 1814",
        "kind": "image"
    },
    {
        "id": "r259",
        "name": "napoleon_six_days_campaign_map_1814",
        "url": "https://commons.wikimedia.org/wiki/File:Carte_pour_servir_%C3%A0_la_campagne_de_1814_-_btv1b84955336.jpg",
        "shows": "Contemporary map of the Campaign of France and the Six Days Campaign, 1814, BnF Gallica",
        "kind": "map"
    },
    {
        "id": "r261",
        "name": "talleyrand_senate_deposition_1814_document",
        "url": "https://commons.wikimedia.org/wiki/File:MAIRIE_DE_TOULOUSE._NOUVELLES_OFFICIELLES._EXTRAIT_du_Moniteur_du_4_Avril_1814._SENAT-CONSERVATEUR._EXTRAIT_des_Reg,_AFF3499.jpg",
        "shows": "Official Moniteur decree of the Senat-Conservateur deposing Emperor Napoleon, 3-4 April 1814, Musee Carnavalet",
        "kind": "document"
    },
    {
        "id": "r262",
        "name": "fontainebleau_palace_photo",
        "url": "https://commons.wikimedia.org/wiki/File:Ch%C3%A2teau_de_Fontainebleau_-_escalier_(Fontainebleau).jpg",
        "shows": "Palace of Fontainebleau, panoramic view of the horseshoe staircase in the Cour du Cheval Blanc",
        "kind": "image"
    },
    {
        "id": "r265",
        "name": "abdication_document_1814_signed",
        "url": "https://commons.wikimedia.org/wiki/File:Abdication_napoleon02.jpg",
        "shows": "Archives Nationales, Napoleon's signed act of abdication at Fontainebleau, 6 April 1814",
        "kind": "document"
    },
    {
        "id": "r266",
        "name": "treaty_of_fontainebleau_1814_document",
        "url": "https://commons.wikimedia.org/wiki/File:Lettre_autographe_sign%C3%A9e_de_Napol%C3%A9on_1er-_Archives_nationales-AE-I-1-19.jpg",
        "shows": "Archives Nationales AE-I-1-19, Napoleon's signed credential granting full powers for the Treaty of Fontainebleau, April 1814",
        "kind": "document"
    },
    {
        "id": "r269",
        "name": "josephine_death_1814_print",
        "url": "https://commons.wikimedia.org/wiki/File:Pierre-Paul_Prud%27hon_001.jpg",
        "shows": "Pierre-Paul Prud'hon, Portrait of Empress Josephine seated in the park at Malmaison, Musee du Louvre",
        "kind": "image"
    }
]

def sync_requests():
    req_data = json.loads(REQUESTS_FILE.read_text(encoding='utf-8'))
    idx_data = json.loads(INDEX_FILE.read_text(encoding='utf-8'))
    indexed = {Path(a['file']).stem: a['file'] for a in idx_data.get('assets', [])}
    changed = False
    for r in req_data.get('requests', []):
        if r['name'] in indexed and r.get('status') != 'downloaded':
            r['status'] = 'downloaded'
            r['file'] = indexed[r['name']]
            changed = True
    if changed:
        REQUESTS_FILE.write_text(json.dumps(req_data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')

for item in items:
    dest_subdir = fetch.KIND_DIRS.get(item['kind'], 'other')
    for old_f in (PROJ_DIR / 'assets' / dest_subdir).glob(f"{item['name']}.*"):
        old_f.unlink()
        print(f"Removed old {old_f.name}")
    print(f"Downloading {item['id']}: {item['name']}...")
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
print("Finished downloading all Chapter 13 items!")
