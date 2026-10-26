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
        "id": "r194",
        "name": "british_smugglers_coast_print",
        "url": "https://commons.wikimedia.org/wiki/File:George_Morland_-_Smugglers_-_B1985.36.1390_-_Yale_Center_for_British_Art.jpg",
        "shows": "George Morland, Smugglers landing goods on a rocky beach, c. 1790-1800, Yale Center for British Art",
        "kind": "image"
    },
    {
        "id": "r195",
        "name": "british_manufacturing_cotton_coffee_goods",
        "url": "https://commons.wikimedia.org/wiki/File:West_India_Docks._View_of_the_Opening_of_the_Grand_Dock_with_-_the_Henry_Addington_-_decorated_with_the_colours_of_all_Nations_-_27_August_1802,_and_the_Echo_RMG_PW7697.jpg",
        "shows": "Opening of the Grand Dock at the West India Docks, London, 1802, British merchant shipping, Royal Museums Greenwich",
        "kind": "image"
    },
    {
        "id": "r196",
        "name": "lisbon_french_invasion_junot_1807",
        "url": "https://commons.wikimedia.org/wiki/File:Domingos_Sequeira-Junot_protecting_the_city_of_Lisbon.jpg",
        "shows": "Domingos Sequeira, Junot in Lisbon, 1808, contemporary French occupation of Portugal",
        "kind": "image"
    },
    {
        "id": "r197",
        "name": "portuguese_royal_family_flees_brazil_1807",
        "url": "https://commons.wikimedia.org/wiki/File:Embarque_da_Fam%C3%ADlia_Real_para_o_Brasil_-_Nicolas-Louis-Albert_Delerive,_attrib._(Museu_Nacional_dos_Coches).png",
        "shows": "Departure of the Portuguese Royal Family for Brazil from Belem, November 1807, Museu Nacional dos Coches",
        "kind": "image"
    },
    {
        "id": "r200",
        "name": "bayonne_abdications_1808_print",
        "url": "https://commons.wikimedia.org/wiki/File:Charles_and_Ferdinand_at_Bayonne_in_1808_(F._Myrbach).jpg",
        "shows": "Charles IV and Ferdinand VII before Napoleon at Bayonne, May 1808",
        "kind": "image"
    },
    {
        "id": "r204",
        "name": "goya_disasters_of_war_print",
        "url": "https://commons.wikimedia.org/wiki/File:Plate_30_from_%27The_Disasters_of_War%27_(Los_Desastres_de_la_Guerra)-_%27_Ravages_of_War%27_(Estragos_de_la_guerra)_MET_MM7182.jpg",
        "shows": "Francisco de Goya, Los Desastres de la Guerra, Plate 30, Estragos de la guerra, Metropolitan Museum of Art",
        "kind": "image"
    },
    {
        "id": "r205",
        "name": "spanish_guerrilla_painting",
        "url": "https://commons.wikimedia.org/wiki/File:1853%2C_Los_m%C3%A1rtires_de_la_libertad_espa%C3%B1ola%2C_vol_II%2C_El_Empecinado_bate_en_Retortillo_una_columna_francesa.jpg",
        "shows": "Spanish guerrilla fighters under El Empecinado ambushing a French column at Retortillo",
        "kind": "image"
    },
    {
        "id": "r208",
        "name": "peninsular_war_map",
        "url": "https://commons.wikimedia.org/wiki/File:Carte_Des_Royaumes_D%27Espagne_et_de_Portugal_o%C3%B9_l%27on_a_marqu%C3%A9_les_Routes_de_Poste,_et_les_limites_des_diverses_Provinces_et_Gouvernemens.jpg",
        "shows": "Contemporary detailed map of the Kingdoms of Spain and Portugal, 1808",
        "kind": "map"
    },
    {
        "id": "r211",
        "name": "lannes_wounded_aspern_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Lannes_bless%C3%A9_mortellement_est_emport%C3%A9_du_champ_de_bataille_d%27Essling,_22_mai_1809._G.33651.jpg",
        "shows": "Marshal Lannes mortally wounded being carried from the battlefield of Aspern-Essling, 22 May 1809, Musee Carnavalet",
        "kind": "image"
    },
    {
        "id": "r212",
        "name": "wagram_battle_painting_vernet",
        "url": "https://commons.wikimedia.org/wiki/File:Napoleon_Wagram.jpg",
        "shows": "Horace Vernet, The Battle of Wagram, 6 July 1809, Versailles Galerie des Batailles",
        "kind": "image"
    },
    {
        "id": "r215",
        "name": "marie_louise_portrait",
        "url": "https://commons.wikimedia.org/wiki/File:Austria-03332_-_Empress_of_the_French_(32811864831).jpg",
        "shows": "Francois Gerard, Portrait of Empress Marie-Louise of Austria, Empress of the French",
        "kind": "image"
    },
    {
        "id": "r218",
        "name": "birth_king_of_rome_celebration_print",
        "url": "https://commons.wikimedia.org/wiki/File:Naissance_du_roi_de_Rome,_20_mars_1811,_ND2881.jpg",
        "shows": "Celebrations in Paris for the birth of the King of Rome, 20 March 1811, Musee Carnavalet",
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
print("Finished downloading all Chapter 11 items!")
