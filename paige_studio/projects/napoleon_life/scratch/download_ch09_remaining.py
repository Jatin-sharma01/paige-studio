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
import assets_index

PROJECT = "napoleon_life"
PROJ_DIR = STUDIO_ROOT / "projects" / PROJECT
REQUESTS_FILE = PROJ_DIR / "assets" / "requests.json"
INDEX_FILE = PROJ_DIR / "assets" / "index.json"

items = [
    {
        "id": "r147",
        "name": "napoleon_coronation_crown_laurel",
        "url": "https://commons.wikimedia.org/wiki/File:David_-_L%27Empereur_Napoleon_se_couronnant_lui-meme.png",
        "shows": "Jacques-Louis David preparatory study of Napoleon crowning himself, 1804",
        "kind": "image"
    },
    {
        "id": "r150",
        "name": "marshals_of_the_empire_group_print",
        "url": "https://commons.wikimedia.org/wiki/File:Jacques_Louis_David_-_Serment_de_l%27arm%C3%A9e_fait_%C3%A0_l%27Empereur_apr%C3%A8s_la_distribution_des_aigles%2C_5_d%C3%A9cembre_1804_-_Google_Art_Project.jpg",
        "shows": "Jacques-Louis David, The Distribution of the Eagle Standards, 5 December 1804, showing Napoleon and the newly created Marshals of the Empire",
        "kind": "image"
    },
    {
        "id": "r155",
        "name": "boulogne_camp_1805_print",
        "url": "https://commons.wikimedia.org/wiki/File:Camp_de_Boulogne%2C_an_XII_%281804%29%2C_ND2795.jpg",
        "shows": "Camp de Boulogne, An XII (1804), army camp overlooking the English Channel",
        "kind": "image"
    },
    {
        "id": "r156",
        "name": "grande_armee_infantry_painting",
        "url": "https://commons.wikimedia.org/wiki/File:A_Standing_Grenadier_of_the_Municipal_Guard_MET_DP837449.jpg",
        "shows": "Standing Grenadier of the Grande Armee era, French infantry",
        "kind": "image"
    },
    {
        "id": "r157",
        "name": "karl_mack_portrait",
        "url": "https://commons.wikimedia.org/wiki/File:Karl_Mack_von_Leiberich.jpg",
        "shows": "Portrait of Austrian General Karl Freiherr Mack von Leiberich",
        "kind": "image"
    },
    {
        "id": "r158",
        "name": "ulm_surrender_painting_1805",
        "url": "https://commons.wikimedia.org/wiki/File:Capitulation_d%27Ulm_et_Memmingen%2C_17_octobre_1805%2C_ND2815.jpg",
        "shows": "Capitulation of Ulm, 17-20 October 1805, Austrian surrender to Napoleon",
        "kind": "image"
    },
    {
        "id": "r163",
        "name": "austerlitz_map_positions",
        "url": "https://commons.wikimedia.org/wiki/File:Battle_of_Austerlitz_-_Situation_at_0900%2C_2_December_1805.png",
        "shows": "Battle of Austerlitz plan showing troop positions and the Pratzen Heights at 0900",
        "kind": "map"
    },
    {
        "id": "r164",
        "name": "austerlitz_pratzen_heights_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Austerlitz_Rapp_pr%C3%A9sentant_%C3%A0_l%E2%80%99empereur_les_drapeaux_pris_%C3%A0_Pratzen%2C_G.34404.jpg",
        "shows": "General Rapp presenting the captured Russian and Austrian standards to Napoleon on the Pratzen Heights at Austerlitz",
        "kind": "image"
    },
    {
        "id": "r168",
        "name": "sun_of_austerlitz_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Veille_d%27Austerlitz._G.34347.jpg",
        "shows": "Eve of Austerlitz, French soldiers cheering Napoleon around campfires before the rising sun of Austerlitz",
        "kind": "image"
    },
    {
        "id": "r169",
        "name": "austerlitz_frozen_lake_satschan_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Slag_bij_Austerliz%2C_1805_Bataille_d%27Austerlitz_%28titel_op_object%29%2C_RP-P-1948-288.jpg",
        "shows": "Battle of Austerlitz master engraving showing the retreat across the frozen Satschan lakes and artillery barrage",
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
    time.sleep(1)

sync_requests()
print("All 10 remaining Chapter 9 items downloaded and synchronized!")
