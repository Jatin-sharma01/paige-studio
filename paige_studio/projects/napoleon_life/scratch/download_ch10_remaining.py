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
        "id": "r174",
        "name": "frederick_william_iii_prussia_portrait",
        "url": "https://commons.wikimedia.org/wiki/File:Portret_van_Friedrich_Wilhelm_III_van_Pruisen,_RP-P-1911-4576.jpg",
        "shows": "Portrait of King Frederick William III of Prussia, engraving after Francois Gerard",
        "kind": "image"
    },
    {
        "id": "r175",
        "name": "jena_battle_painting_vernet",
        "url": "https://commons.wikimedia.org/wiki/File:E.Jean.Horace.Vernet.Battleof.Jena1836.jpg",
        "shows": "Horace Vernet, The Battle of Jena, 14 October 1806, Napoleon inspecting the Imperial Guard",
        "kind": "image"
    },
    {
        "id": "r176",
        "name": "auerstedt_battle_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Bataille_d%27Auerstaedt,_14_octobre_1806.jpg",
        "shows": "The Battle of Auerstedt, 14 October 1806, Marshal Davout defeating the Prussian main army",
        "kind": "image"
    },
    {
        "id": "r179",
        "name": "napoleon_tomb_frederick_the_great_potsdam",
        "url": "https://commons.wikimedia.org/wiki/File:Napol%C3%A9on_au_tombeau_de_Fr%C3%A9d%C3%A9ric_le_Grand_-_(estampe)_(%C3%89tat_avec_la_lettre)_-_Grav%C3%A9_par_Jazet_;_Ponce-Camus_pinxit_et_Peint_par_Ponce-Camus_-_btv1b53292874z.jpg",
        "shows": "Napoleon paying homage at the tomb of Frederick the Great in Potsdam, 1806, engraving after Ponce-Camus",
        "kind": "image"
    },
    {
        "id": "r181",
        "name": "berlin_decree_1806_document",
        "url": "https://commons.wikimedia.org/wiki/File:Decret_berlin2.jpg",
        "shows": "The Berlin Decree of 21 November 1806, establishing the Continental Blockade",
        "kind": "document"
    },
    {
        "id": "r182",
        "name": "continental_system_map",
        "url": "https://commons.wikimedia.org/wiki/File:French_Empire_1810.jpg",
        "shows": "Map of Napoleonic Europe and the Continental System in 1810",
        "kind": "map"
    },
    {
        "id": "r183",
        "name": "eylau_gros_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Antoine-Jean_Gros_-_Napoleon_on_the_Battlefield_of_Eylau_-_Google_Art_Project.jpg",
        "shows": "Antoine-Jean Gros, Napoleon on the Battlefield of Eylau, 1808",
        "kind": "image"
    },
    {
        "id": "r184",
        "name": "eylau_cavalry_charge_murat_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Battle_of_Eylau_1807_by_Jean-Antoine-Sim%C3%A9on.jpg",
        "shows": "Jean-Antoine-Simeon Fort, The Great Cavalry Charge at Eylau led by Murat, 8 February 1807",
        "kind": "image"
    },
    {
        "id": "r186",
        "name": "friedland_vernet_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Battle_of_Friedland_-_Versailles.jpg",
        "shows": "Horace Vernet, The Battle of Friedland, 14 June 1807, Versailles MV 1554",
        "kind": "image"
    },
    {
        "id": "r187",
        "name": "friedland_map_alle_river",
        "url": "https://commons.wikimedia.org/wiki/File:Bataille_de_Friedland_le_14_juin_1807_-_grav%C3%A9_par_J._Fialkowski_-_btv1b53035203z.jpg",
        "shows": "Contemporary plan of the Battle of Friedland on the Alle River, 14 June 1807",
        "kind": "map"
    },
    {
        "id": "r188",
        "name": "tilsit_raft_niemen_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Entrevue_de_Napol%C3%A9on_I.er_et_de_l%27empereur_Alexandre_%C3%A0_Tilsit_-_estampe_-_btv1b84134598.jpg",
        "shows": "Meeting of Napoleon and Alexander I on the raft on the Niemen at Tilsit, 25 June 1807",
        "kind": "image"
    },
    {
        "id": "r189",
        "name": "treaty_of_tilsit_1807_document",
        "url": "https://commons.wikimedia.org/wiki/File:Borodinskaya_panorama_museum_-_Alexander%27s_Manifesto_on_Peace_with_France_in_1807.jpg",
        "shows": "Imperial Russian Manifesto proclaiming the Peace and Treaty of Tilsit with France, 1807",
        "kind": "document"
    },
    {
        "id": "r191",
        "name": "warsaw_grand_duchy_map_1807",
        "url": "https://commons.wikimedia.org/wiki/File:AGAD_Duchy_of_Warsaw_map_1812.png",
        "shows": "Historical map of the Duchy of Warsaw created by Napoleon in 1807",
        "kind": "map"
    },
    {
        "id": "r193",
        "name": "napoleon_imperial_guard_grenadier_painting",
        "url": "https://commons.wikimedia.org/wiki/File:A_Standing_Grenadier_of_the_Municipal_Guard_MET_DP837449.jpg",
        "shows": "Edouard Detaille, Standing Grenadier of the Imperial Guard era, Metropolitan Museum of Art",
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
print("Finished downloading all Chapter 10 items!")
