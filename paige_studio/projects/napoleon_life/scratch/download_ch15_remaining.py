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
        "id": "r308",
        "name": "napoleon_st_helena_garden_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Napol%C3%A9on_A_Sainte-H%C3%A9l%C3%A8ne_-_estampe_-_btv1b6954912s.jpg",
        "shows": "Napoleon in captivity at Saint Helena in the garden of Longwood, BnF Gallica print",
        "kind": "image"
    },
    {
        "id": "r309",
        "name": "las_cases_dictating_memorial_print",
        "url": "https://commons.wikimedia.org/wiki/File:Napol%C3%A9on_Ier_dictant_ses_m%C3%A9moires_aux_g%C3%A9n%C3%A9raux_Montholon_et_Gourgaud_en_pr%C3%A9sence_du_grand-mar%C3%A9chal_Bertrand_et_du_comte_de_Las_Cases.jpg",
        "shows": "Jean-Baptiste Mauzaisse, Napoleon dictating his memoirs at Longwood in presence of Count de Las Cases, Bertrand, Montholon and Gourgaud",
        "kind": "image"
    },
    {
        "id": "r310",
        "name": "memorial_de_sainte_helene_title_page",
        "url": "https://commons.wikimedia.org/wiki/File:Memorial_de_Sainte-Helene._Ser._5-8_1852_(136218261).jpg",
        "shows": "Emmanuel de Las Cases, Memorial de Sainte-Helene, illustrated title page engraved by Auguste Raffet",
        "kind": "image"
    },
    {
        "id": "r313",
        "name": "napoleon_tomb_saint_helena_unnamed_1821",
        "url": "https://commons.wikimedia.org/wiki/File:Tombeau_de_Napol%C3%A9on_I,_%C3%A0_Sainte_H%C3%A9l%C3%A8ne_-_estampe_-_btv1b8414116s.jpg",
        "shows": "Tombeau de Napoleon Ier a Sainte-Helene, contemporary print of the unmarked tomb in the Valley of the Willows, BnF Gallica",
        "kind": "image"
    },
    {
        "id": "r314",
        "name": "retour_des_cendres_1840_funeral_procession",
        "url": "https://commons.wikimedia.org/wiki/File:Retour_des_cendres_de_l%27empereur_Napol%C3%A9on_Ier,_d%C3%A9cembre_1840,_ND1945(2).jpg",
        "shows": "Musee Carnavalet, Retour des cendres de l'empereur Napoleon Ier, 15 December 1840 funeral procession on the Champs-Elysees",
        "kind": "image"
    },
    {
        "id": "r318",
        "name": "napoleon_apotheosis_lithograph_legend",
        "url": "https://commons.wikimedia.org/wiki/File:Auguste_Raffet_-_Le_R%C3%A9veil_-_1922.260_-_Cleveland_Museum_of_Art.jpg",
        "shows": "Auguste Raffet, Le Reveil (1848), Cleveland Museum of Art, classic lithograph of the Napoleonic legend",
        "kind": "image"
    },
    {
        "id": "r319",
        "name": "gillray_napoleon_cartoon_british_monster_corsican_ogre",
        "url": "https://commons.wikimedia.org/wiki/File:The_corsican_pest-or_Belzebub_going_to_supper._G.26706.jpg",
        "shows": "James Gillray, The Corsican Pest or Belzebub going to supper, Musee Carnavalet, British caricature of Napoleon as demonic monster",
        "kind": "image"
    },
    {
        "id": "r320",
        "name": "napoleon_last_words_head_of_army_print",
        "url": "https://commons.wikimedia.org/wiki/File:Napol%C3%A9on,_Expos%C3%A9_sur_son_lit_de_mort_d%27apr%C3%A8s_le_dessin_original_de_Rubidges,_Fait_%C3%A0_Saint_H%C3%A9l%C3%A8ne_en_presence_des_C.tes_Bertrand_et_Montholon_-_estampe_-_btv1b6955696r.jpg",
        "shows": "BnF Gallica, Napoleon on his deathbed at Saint Helena in presence of Counts Bertrand and Montholon, 5 May 1821",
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
print("Finished downloading all Chapter 15 items!")
