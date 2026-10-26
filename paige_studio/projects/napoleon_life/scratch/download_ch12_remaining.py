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
        "id": "r219",
        "name": "alexander_i_withdraws_from_blockade_1810",
        "url": "https://commons.wikimedia.org/wiki/File:Alexander_I_by_Gerard.jpg",
        "shows": "Francois Gerard, Portrait of Tsar Alexander I of Russia",
        "kind": "image"
    },
    {
        "id": "r220",
        "name": "grande_armee_crossing_niemen_1812_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Passage_du_Ni%C3%A9men_,_G.34431.jpg",
        "shows": "Musee Carnavalet, The Grande Armee crossing the Niemen into Russia, 24 June 1812",
        "kind": "image"
    },
    {
        "id": "r223",
        "name": "faber_du_faur_russia_bivouac",
        "url": "https://commons.wikimedia.org/wiki/File:Lozna._%D0%9B%D1%91%D0%B7%D0%BD%D0%B0_(C._Faber_du_Faur,_4.08.1812).jpg",
        "shows": "Christian Wilhelm von Faber du Faur, Bivouac of the Grande Armee at Lozna in Russia, August 1812",
        "kind": "image"
    },
    {
        "id": "r226",
        "name": "russian_peasants_burning_fields_1812",
        "url": "https://commons.wikimedia.org/wiki/File:French_retreat_in_1812_by_Pryanishnikov.jpg",
        "shows": "Illarion Pryanishnikov, In 1812, Russian peasant partisans capturing French troops during the invasion",
        "kind": "image"
    },
    {
        "id": "r227",
        "name": "typhus_horses_dead_russian_road_1812",
        "url": "https://commons.wikimedia.org/wiki/File:Christian_Wilhelm_von_Faber_du_Faur_-_Dead_soldiers_of_the_Grand_Arm%C3%A9e_(color).jpg",
        "shows": "Christian Wilhelm von Faber du Faur, Fallen soldiers and abandoned wagons on the Russian road, 1812",
        "kind": "image"
    },
    {
        "id": "r231",
        "name": "moscow_kremlin_1812_view",
        "url": "https://commons.wikimedia.org/wiki/File:Entr%C3%A9e_des_Fran%C3%A7ais_%C3%A0_Moscou,_15_septembre_1812,_ND3010(2).jpg",
        "shows": "Musee Carnavalet, The French army entering Moscow and viewing the Kremlin, 15 September 1812",
        "kind": "image"
    },
    {
        "id": "r232",
        "name": "napoleon_enters_moscow_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Before_Moscow_waiting_for_boyars_(Vereshchagin)_FRAME.jpg",
        "shows": "Vasily Vereshchagin, Napoleon on Poklonnaya Hill before Moscow waiting for the boyars deputation, 1812",
        "kind": "image"
    },
    {
        "id": "r238",
        "name": "retreat_from_moscow_frozen_soldiers_vereshchagin",
        "url": "https://commons.wikimedia.org/wiki/File:RR_v01_d124_retreat_from_moscow_-_by_v_v_vereshchagin.jpg",
        "shows": "Vasily Vereshchagin, Napoleon's Retreat from Moscow through the snow along the road",
        "kind": "image"
    },
    {
        "id": "r239",
        "name": "cossacks_attacking_french_retreat",
        "url": "https://commons.wikimedia.org/wiki/File:Cossacks_attacking_French_soldiers_in_a_forest.jpg",
        "shows": "Cossack cavalry attacking French troops retreating through the snow in 1812",
        "kind": "image"
    },
    {
        "id": "r240",
        "name": "berezina_crossing_january_suchodolski",
        "url": "https://commons.wikimedia.org/wiki/File:Berezyna.jpg",
        "shows": "January Suchodolski, The Crossing of the Berezina, 1866, National Museum in Warsaw",
        "kind": "image"
    },
    {
        "id": "r241",
        "name": "berezina_map_1812",
        "url": "https://commons.wikimedia.org/wiki/File:Battle_of_Berezina_map-fr.svg",
        "shows": "Plan and map of the Battle and Crossing of the Berezina, 26-29 November 1812",
        "kind": "map"
    },
    {
        "id": "r242",
        "name": "napoleon_sled_leaving_army_1812",
        "url": "https://commons.wikimedia.org/wiki/File:Napoleon_vlucht_uit_Rusland,_1812_De_Vlucht_uit_Moskouw_(titel_op_object),_RP-P-OB-87.022.jpg",
        "shows": "Rijksmuseum, Napoleon leaving the army in a sledge from Russia, December 1812",
        "kind": "image"
    },
    {
        "id": "r243",
        "name": "paris_malet_conspiracy_1812",
        "url": "https://commons.wikimedia.org/wiki/File:Ex%C3%A9cution_des_g%C3%A9n%C3%A9raux_Mallet,_Guidal,_Lahorie_et_consors,_ayant_conspir%C3%A9s_contre_le_gouvernement_de_Napol%C3%A9on_Bonaparte,,_D.6092.jpg",
        "shows": "Musee Carnavalet, The execution of General Malet and conspirators in Paris, October 1812",
        "kind": "image"
    },
    {
        "id": "r244",
        "name": "russian_campaign_losses_graph_minard",
        "url": "https://commons.wikimedia.org/wiki/File:Carte_figurative_des_pertes_successives_en_hommes_de_l%27arm%C3%A9e_fran%C3%A7aise_dans_la_Campagne_de_Russie_1812-13.jpg",
        "shows": "Charles Minard, Carte figurative des pertes successives en hommes de l'armee francaise dans la Campagne de Russie 1812-1813",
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
print("Finished downloading all Chapter 12 items!")
