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
        "id": "r325",
        "name": "napoleon_portrait_delaroche_1838",
        "url": "https://commons.wikimedia.org/wiki/File:Napoleon_at_Fontainebleau,_31_March_1814_(by_Hippolyte_Paul_Delaroche).jpg",
        "shows": "Paul Delaroche, Napoleon Bonaparte at Fontainebleau, 31 March 1814",
        "kind": "image"
    },
    {
        "id": "r326",
        "name": "napoleon_gros_first_consul_portrait",
        "url": "https://commons.wikimedia.org/wiki/File:Gros_-_First_Consul_Bonaparte.png",
        "shows": "Antoine-Jean Gros, Bonaparte First Consul, 1802, Musée de la Légion d'honneur",
        "kind": "image"
    },
    {
        "id": "r327",
        "name": "napoleon_gros_arcole_young_general",
        "url": "https://commons.wikimedia.org/wiki/File:Antoine-Jean_Gros_-_Bonaparte_au_pont_d%27Arcole.jpg",
        "shows": "Antoine-Jean Gros, Bonaparte on the Bridge at Arcole, 1796, Musée du Louvre",
        "kind": "image"
    },
    {
        "id": "r328",
        "name": "napoleon_vernet_on_horse_grey_coat",
        "url": "https://commons.wikimedia.org/wiki/File:1807,_Friedland_MET_DT2144.jpg",
        "shows": "Ernest Meissonier, 1807 Friedland, Napoleon on horseback in his iconic grey overcoat, Metropolitan Museum of Art",
        "kind": "image"
    },
    {
        "id": "r329",
        "name": "napoleon_hat_and_coat_museum_photo",
        "url": "https://commons.wikimedia.org/wiki/File:Paris_-_Mus%C3%A9e_de_l%27Arm%C3%A9e_-_Chapeau_ayant_appartenu_%C3%A0_Napol%C3%A9on_Bonaparte.jpg",
        "shows": "Napoleon's authentic bicorne hat on display at the Musée de l'Armée, Invalides, Paris",
        "kind": "image"
    },
    {
        "id": "r330",
        "name": "napoleon_imperial_eagle_standard",
        "url": "https://commons.wikimedia.org/wiki/File:Battle_damaged_French_Imperial_Eagle_MDLA.JPG",
        "shows": "French Imperial Eagle standard from the Napoleonic Wars, Musée de l'Armée",
        "kind": "image"
    },
    {
        "id": "r331",
        "name": "french_cannon_napoleonic_battery_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Vernet-Battle_of_Hanau.jpg",
        "shows": "Horace Vernet, The Battle of Hanau, General Drouot commanding the artillery battery of the Imperial Guard in action",
        "kind": "image"
    },
    {
        "id": "r332",
        "name": "napoleonic_infantry_square_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Elizabeth_Thompson_-_The_28th_Regiment_at_Quatre_Bras_-_Google_Art_Project.jpg",
        "shows": "Elizabeth Thompson (Lady Butler), The 28th Regiment at Quatre Bras, iconic depiction of an infantry square repelling cavalry",
        "kind": "image"
    },
    {
        "id": "r333",
        "name": "napoleonic_cavalry_charge_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Edouard_Detaille_-_Vive_L%27Empereur_-_Google_Art_Project.jpg",
        "shows": "Edouard Detaille, Vive L'Empereur! (1891), classic charge of the 4th Hussars cavalry regiment",
        "kind": "image"
    },
    {
        "id": "r334",
        "name": "napoleonic_field_hospital_print",
        "url": "https://commons.wikimedia.org/wiki/File:Larrey%27s_Flying_Ambulance.jpg",
        "shows": "Baron Dominique Jean Larrey's flying ambulance (ambulance volante) and field hospital treating wounded soldiers on the battlefield",
        "kind": "image"
    },
    {
        "id": "r335",
        "name": "napoleon_staff_map_table_bivouac",
        "url": "https://commons.wikimedia.org/wiki/File:Austerlitz-lejeune.jpg",
        "shows": "Louis-François Lejeune, Napoleon and his staff at bivouac on the eve of battle studying operational maps",
        "kind": "map"
    },
    {
        "id": "r336",
        "name": "napoleon_secretary_dictating_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Napol%C3%A9on_dictant_ses_ordres.png",
        "shows": "Napoleon dictating his orders and dispatches to his military secretary at his desk",
        "kind": "image"
    },
    {
        "id": "r337",
        "name": "paper_dispatch_courier_horse_rider_print",
        "url": "https://commons.wikimedia.org/wiki/File:Qui_vive_-Estafette_du_Gouvernement._pl.8%2C_G.9465.jpg",
        "shows": "Musée Carnavalet, Qui vive! Estafette du Gouvernement, Napoleonic imperial courier galloping on horseback with urgent military dispatches",
        "kind": "image"
    },
    {
        "id": "r338",
        "name": "europe_map_1789_1815",
        "url": "https://commons.wikimedia.org/wiki/File:Europe_1815.jpg",
        "shows": "Comprehensive political map of Europe in 1815 established by the Congress of Vienna",
        "kind": "map"
    },
    {
        "id": "r339",
        "name": "european_coalition_maps_series",
        "url": "https://commons.wikimedia.org/wiki/File:Europe_1812_map_en.png",
        "shows": "Political map of Europe in 1812 showing the French Empire and the Coalitions opposing Napoleon",
        "kind": "image"
    },
    {
        "id": "r340",
        "name": "napoleonic_wars_battles_chart_table",
        "url": "https://commons.wikimedia.org/wiki/File:Map_of_battles_of_Napoleonic_wars.png",
        "shows": "Comprehensive reference chart and map of all major battles of the Napoleonic Wars from 1796 to 1815",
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
print("Finished downloading all general items!")
