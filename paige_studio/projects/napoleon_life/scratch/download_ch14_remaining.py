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
        "id": "r271",
        "name": "napoleon_elba_arrival_1814_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Arriv%C3%A9e_de_Napol%C3%A9on_dans_l%E2%80%99Ile_d%E2%80%99Elbe._G.27613.jpg",
        "shows": "Musee Carnavalet, Napoleon arriving on the Island of Elba, May 1814",
        "kind": "image"
    },
    {
        "id": "r275",
        "name": "napoleon_leaves_elba_1815_painting",
        "url": "https://commons.wikimedia.org/wiki/File:D%C3%A9part_de_l%27Ile_d%27Elbe._Le_26_F%C3%A9vrier_1815,_%C3%A0_5_heures_du_soir._G.34030.jpg",
        "shows": "Musee Carnavalet, Departure from the Island of Elba, 26 February 1815",
        "kind": "image"
    },
    {
        "id": "r278",
        "name": "laffrey_confrontation_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Napoleon%27s_return_from_the_Island_of_Elba%2C_March_7th_1815_-_painted_by_Steuben_%3B_engraved_by_Geo._Sanders._LCCN2009633691.jpg",
        "shows": "Carl von Steuben, Napoleon's return from Elba, confronting the 5th Line Regiment at Laffrey, 7 March 1815, Library of Congress",
        "kind": "image"
    },
    {
        "id": "r280",
        "name": "ney_with_napoleon_auxerre_1815_print",
        "url": "https://commons.wikimedia.org/wiki/File:Krijgsraad_van_Napoleon_voor_de_slag_bij_Waterloo,_1815,_RP-P-OB-87.270.jpg",
        "shows": "Rijksmuseum, Napoleon and Marshal Ney reunited in 1815 for the campaign",
        "kind": "image"
    },
    {
        "id": "r281",
        "name": "napoleon_entering_paris_march_1815_tuileries_print",
        "url": "https://commons.wikimedia.org/wiki/File:Arriv%C3%A9e_de_Nicolas_Buonaparte_aux_Tuileries,_le_20_mars_1815.jpg",
        "shows": "Napoleon carried into the Tuileries Palace on 20 March 1815",
        "kind": "image"
    },
    {
        "id": "r282",
        "name": "louis_xviii_flight_1815_print",
        "url": "https://commons.wikimedia.org/wiki/File:Pi%C3%A8ce_fac%C3%A9tieuse_relative_au_d%C3%A9part_de_Louis_XVIII_-_estampe_-_Le_D%C3%A9part_-_btv1b84139738.jpg",
        "shows": "Contemporary caricature print of the departure of King Louis XVIII from the Tuileries, March 1815, BnF Gallica",
        "kind": "image"
    },
    {
        "id": "r283",
        "name": "hundred_days_caricature_vol_d_aigle",
        "url": "https://commons.wikimedia.org/wiki/File:Caricature_sur_le_retour_en_France_de_Napol%C3%A9on_I.er_-_estampe_-_Grande_distribution_de_balais_en_1815_-_btv1b8413988q.jpg",
        "shows": "Contemporary 1815 caricature on the return of Napoleon from Elba sweeping away the Bourbon monarchy, BnF Gallica",
        "kind": "image"
    },
    {
        "id": "r284",
        "name": "seventh_coalition_declaration_1815_document",
        "url": "https://commons.wikimedia.org/wiki/File:D%C3%A9clarations_Du_Congr%C3%A8s_De_Vienne,_13_et_25_mars_1815_-_estampe_-_btv1b6954650f.jpg",
        "shows": "Official printed Declaration of the Congress of Vienna placing Napoleon Bonaparte outside the law, 13 March 1815, BnF Gallica",
        "kind": "document"
    },
    {
        "id": "r287",
        "name": "ligny_battle_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Bataille_de_Ligny,_G.34451.jpg",
        "shows": "Musee Carnavalet, The Battle of Ligny, 16 June 1815, Napoleon's last victory",
        "kind": "image"
    },
    {
        "id": "r296",
        "name": "waterloo_blucher_arrives_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Ludwig_Elsholtz_Erst%C3%BCrmung_von_Planchenois.jpg",
        "shows": "Ludwig Elsholtz, The Storming of Plancenoit, arrival of Field Marshal Blucher's Prussian army at Waterloo",
        "kind": "image"
    },
    {
        "id": "r297",
        "name": "waterloo_imperial_guard_last_charge_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Charge_des_lanciers_rouges_%C3%A0_Waterloo.jpg",
        "shows": "The attack of the cavalry and Imperial Guard at Waterloo, 18 June 1815",
        "kind": "image"
    },
    {
        "id": "r298",
        "name": "waterloo_old_guard_retreat_cambronne_print",
        "url": "https://commons.wikimedia.org/wiki/File:La_Garde_meurt_et_ne_se_rend_pas,_mais_Buonaparte_se_rend_et_ne_meurt_pas._G.27581.jpg",
        "shows": "Musee Carnavalet, The Old Guard at Waterloo, La Garde meurt et ne se rend pas",
        "kind": "image"
    },
    {
        "id": "r300",
        "name": "second_abdication_22_june_1815_document",
        "url": "https://commons.wikimedia.org/wiki/File:Abdication_Napol%C3%A9on_1er_-_22_juin_1815.JPG",
        "shows": "Archives Nationales, Napoleon's handwritten and signed act of second abdication, 22 June 1815",
        "kind": "document"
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
print("Finished downloading all Chapter 14 items!")
