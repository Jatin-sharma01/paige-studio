import argparse
import json
import os
import sys
import time
from pathlib import Path
from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')

STUDIO_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(STUDIO_ROOT))
sys.path.insert(0, str(STUDIO_ROOT / 'agents' / 'downloader'))
sys.path.insert(0, str(STUDIO_ROOT / 'agents' / 'shared'))

import fetch

PROJECT = "napoleon_life"
PROJ_DIR = STUDIO_ROOT / "projects" / PROJECT
REQUESTS_FILE = PROJ_DIR / "assets" / "requests.json"
INDEX_FILE = PROJ_DIR / "assets" / "index.json"

replacements = [
    {
        "id": "r012",
        "name": "corsica_map_1700s",
        "url": "https://commons.wikimedia.org/wiki/File:Carte_de_l%27isle_de_Corse_-_%28Bellin%29_-_btv1b85926541.jpg",
        "shows": "Jacques-Nicolas Bellin, Carte de l'isle de Corse, detailed 18th-century survey map of Corsica, BnF Gallica",
        "kind": "map",
        "note": "REPLACED (Round 2): Downloaded high-resolution 18th-century Bellin survey map of Corsica (4672x7371) from BnF Gallica."
    },
    {
        "id": "r019",
        "name": "napoleon_at_brienne_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Bonaparte%2C_the_Novice%2C_at_the_School_of_Brienne_SAAM-1973.130.99_1.jpg",
        "shows": "Bonaparte, the Novice, at the School of Brienne, Smithsonian American Art Museum",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced modern book cover with authentic 2925x2297 Smithsonian print of Bonaparte at Brienne."
    },
    {
        "id": "r022",
        "name": "valence_1780s_view",
        "url": "https://commons.wikimedia.org/wiki/File:Plan_de_la_Ville_et_du_Chateau_d%27Auxonne_-_btv1b530067144_(1_of_2).jpg",
        "shows": "18th-century plan and view of the town and military artillery school of Auxonne where Bonaparte served as lieutenant, BnF Gallica",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced 19th-century bridge photo with 10770x4481 BnF Gallica 18th-century plan/view of the Auxonne artillery school."
    },
    {
        "id": "r029",
        "name": "lucien_bonaparte_portrait",
        "url": "https://commons.wikimedia.org/wiki/File:Fabre_-_Lucien_Bonaparte.jpg",
        "shows": "François-Xavier Fabre, Portrait of Lucien Bonaparte (1808), Museo Napoleonico, Rome",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced 19th-century photograph with 2497x3192 painted portrait by François-Xavier Fabre."
    },
    {
        "id": "r046",
        "name": "martinique_old_print",
        "url": "https://commons.wikimedia.org/wiki/File:Habitation_sucreries_en_Martinique_en_1820.jpg",
        "shows": "Historical map and view of the sugar plantations (habitations) in Martinique where Joséphine was raised",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced modern Air France menu with 3249x3914 historical map of Martinique sugar habitations."
    },
    {
        "id": "r050",
        "name": "13_vendemiaire_map_paris",
        "url": "https://commons.wikimedia.org/wiki/File:1790_Plan_de_Verniquet.jpg",
        "shows": "Edme Verniquet, Plan de la ville de Paris (1790), showing the Tuileries Palace, Saint-Roch, and central Paris sections",
        "kind": "map",
        "note": "REPLACED (Round 2): Replaced truncated file with complete 6179x4849 Verniquet 1790 Plan de Paris."
    },
    {
        "id": "r055",
        "name": "napoleon_josephine_wedding_marriage_document",
        "url": "https://commons.wikimedia.org/wiki/File:Mariage_de_Napol%C3%A9on_et_de_Jos%C3%A9phine,_la_veille_du_sacre_-_dessin_-_btv1b6940825j.jpg",
        "shows": "Contemporary drawing of the marriage of Napoleon and Joséphine, BnF Gallica",
        "kind": "document",
        "note": "REPLACED (Round 2): Replaced book cover with 3688x2704 contemporary BnF Gallica drawing of the marriage of Napoleon and Joséphine."
    },
    {
        "id": "r060",
        "name": "augereau_portrait",
        "url": "https://commons.wikimedia.org/wiki/File:Anonymous_-_Portrait_de_Pierre-Fran%C3%A7ois-Charles_Augereau_%281757-1816%29%2C_mar%C3%A9chal_de_France%2C_duc_de_Castiglione%2C_d%C3%A9_-_P153_-_Mus%C3%A9e_Carnavalet.jpg",
        "shows": "Portrait of General Pierre Augereau, Marshal of the Empire and hero of Castiglione, Musée Carnavalet",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced medal with 2495x3063 Musée Carnavalet portrait of Marshal Pierre Augereau."
    },
    {
        "id": "r063",
        "name": "montenotte_battle_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Bataille_de_Montenotte%2C_12_avril_1796%2C_ND2417.jpg",
        "shows": "Contemporary painting of the Battle of Montenotte, 12 April 1796, Napoleon's first victory in Italy, Musée Carnavalet",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced medal with 6096x4558 Musée Carnavalet contemporary painting of the Battle of Montenotte."
    },
    {
        "id": "r065",
        "name": "milan_entry_napoleon_1796",
        "url": "https://commons.wikimedia.org/wiki/File:Entr%C3%A9e_des_Fran%C3%A7ais_dans_Milan%2C_14_mai_1796%2C_ND2422.jpg",
        "shows": "Entry of General Bonaparte and the French Army of Italy into Milan, 15 May 1796, Musée Carnavalet",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced medal with 6064x4558 Musée Carnavalet painting of French entry into Milan."
    },
    {
        "id": "r069",
        "name": "mantua_siege_map_1796",
        "url": "https://commons.wikimedia.org/wiki/File:Plan_du_si%C3%A9ge_de_Mantoue_-_estampe_-_btv1b8402110d.jpg",
        "shows": "Contemporary military plan of the Siege of Mantua, 1796-1797, BnF Gallica",
        "kind": "map",
        "note": "REPLACED (Round 2): Replaced medal with 5768x4176 BnF Gallica contemporary plan of the Siege of Mantua."
    },
    {
        "id": "r071",
        "name": "muiron_portrait",
        "url": "https://commons.wikimedia.org/wiki/File:Arcole_-_%28estampe%29_%28%C3%89tat_sans_le_titre%29_-_Grav%C3%A9_par_Jazet_%3B_H_Vernet_1826_et_Peint_par_Horace_Vernet_-_btv1b532928633.jpg",
        "shows": "Horace Vernet, Captain Jean-Baptiste Muiron shielding General Bonaparte with his body on the Bridge of Arcole, BnF Gallica",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced generic bridge scene with 11997x9945 Horace Vernet composition showing Muiron taking the bullet for Bonaparte."
    },
    {
        "id": "r089",
        "name": "cairo_entry_1798_painting",
        "url": "https://commons.wikimedia.org/wiki/File:G%C3%A9r%C3%B4me--Bonaparte_entrant_au_Caire.jpg",
        "shows": "Jean-Léon Gérôme, Bonaparte Entering Cairo on Horseback (1798), Musée d'Orsay",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced gold statuette with 3920x4000 Jean-Léon Gérôme oil painting of Bonaparte entering Cairo."
    },
    {
        "id": "r127",
        "name": "desaix_portrait",
        "url": "https://commons.wikimedia.org/wiki/File:Portrait_de_Louis_Charles_Antoine_Desaix%2C_G.20828-115.jpg",
        "shows": "Official portrait of General Louis Charles Antoine Desaix in uniform, Musée Carnavalet",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced faint sketch with 3000x2740 Musée Carnavalet official portrait of General Desaix."
    },
    {
        "id": "r128",
        "name": "death_of_desaix_marengo_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Jean_Broc_-_%22Death_of_general_Desaix%22.jpg",
        "shows": "Jean Broc, The Death of General Desaix at the Battle of Marengo, 14 June 1800, Musée de Versailles",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced generic battle scene with 1953x1825 Jean Broc painting of the death of Desaix at Marengo."
    },
    {
        "id": "r139",
        "name": "louisiana_purchase_treaty_1803",
        "url": "https://commons.wikimedia.org/wiki/File:Louisiana_Purchase._Treaty_page_with_signatures.png",
        "shows": "Official Louisiana Purchase Treaty of 1803, signed page with seals of James Monroe, Robert Livingston, and Barbé-Marbois, National Archives",
        "kind": "document",
        "note": "REPLACED (Round 2): Replaced presentation box with 1283x1518 signed treaty text from the National Archives."
    },
    {
        "id": "r141",
        "name": "duke_of_enghien_portrait",
        "url": "https://commons.wikimedia.org/wiki/File:Louis-Antoine_de_Bourbon-Cond%C3%A9.jpg",
        "shows": "Painted portrait of Louis Antoine de Bourbon, Duke of Enghien, in uniform",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced 19th-century photo with 1200x1600 painted portrait of the Duke of Enghien."
    },
    {
        "id": "r155",
        "name": "boulogne_camp_1805_print",
        "url": "https://commons.wikimedia.org/wiki/File:Camp_de_Boulogne%2C_an_XII_%281804%29%2C_ND2795.jpg",
        "shows": "Contemporary print of the Camp of Boulogne, army camp and flat-bottom flotilla, Musée Carnavalet",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced medal with 6096x4558 Musée Carnavalet contemporary print of the Camp of Boulogne."
    },
    {
        "id": "r158",
        "name": "ulm_surrender_painting_1805",
        "url": "https://commons.wikimedia.org/wiki/File:Charles_Th%C3%A9venin_-_Reddition_de_la_ville_d%27Ulm.jpg",
        "shows": "Charles Thévenin, The Surrender of the City of Ulm, 20 October 1805, General Mack capitulating to Napoleon, Musée de Versailles",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced medal with 1843x1212 Charles Thévenin painting of the surrender of Ulm from Versailles."
    },
    {
        "id": "r185",
        "name": "ney_portrait",
        "url": "https://commons.wikimedia.org/wiki/File:Portrait_du_Marechal_Ney_Duc%2C_d%27Elchingen_-_Jean-Louis-Ernest_Meissonier.jpg",
        "shows": "Jean-Louis-Ernest Meissonier, Portrait of Marshal Michel Ney, Duke of Elchingen and Prince of the Moskva",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced medal with 2784x3408 Ernest Meissonier portrait of Marshal Michel Ney."
    },
    {
        "id": "r218",
        "name": "birth_king_of_rome_celebration_print",
        "url": "https://commons.wikimedia.org/wiki/File:Naissance_du_Roi_de_Rome_-_estampe_-_btv1b8413638s.jpg",
        "shows": "Contemporary print celebrating the birth of the King of Rome in Paris, March 1811, BnF Gallica",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced medal with 4368x5680 BnF Gallica print of the birth celebrations in Paris."
    },
    {
        "id": "r221",
        "name": "invasion_of_russia_map_1812",
        "url": "https://commons.wikimedia.org/wiki/File:Map_of_the_Russian_Campaign_1812_LOC_2012593516.jpg",
        "shows": "Map of the Russian Campaign of 1812 showing routes of advance and retreat between Poland and Moscow, Library of Congress",
        "kind": "map",
        "note": "REPLACED (Round 2): Replaced broken SVG with 2470x2122 Library of Congress map of the 1812 Russian Campaign."
    },
    {
        "id": "r231",
        "name": "moscow_kremlin_1812_view",
        "url": "https://commons.wikimedia.org/wiki/File:View_of_Ivanovskaya_Square_by_Fyodor_Alekseyev%2C_1800-1802.jpg",
        "shows": "Fyodor Alekseyev, View of Ivanovskaya Square in the Moscow Kremlin, c. 1800-1802",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced medal with 1020x714 Fyodor Alekseyev historical painting of the Moscow Kremlin."
    },
    {
        "id": "r241",
        "name": "berezina_map_1812",
        "url": "https://commons.wikimedia.org/wiki/File:Passage_of_the_Beresina%2C_26%2C_27_%26_28_November_1812._A.K._Johnston_F.R.G.S._William_Blackwood_and_Sons_%28IA_dr_passage-of-the-beresina-26-27-28-november-1812-ak-johnston-frgs-13200090%29.jpg",
        "shows": "Passage of the Berezina, 26-28 November 1812, military operational atlas map, A.K. Johnston",
        "kind": "map",
        "note": "REPLACED (Round 2): Replaced broken SVG with 6113x4793 high-resolution atlas map of the Berezina crossing."
    },
    {
        "id": "r285",
        "name": "belgium_1815_campaign_map",
        "url": "https://commons.wikimedia.org/wiki/File:Waterloo_campaign_1815.jpg",
        "shows": "Operational military map of the Waterloo campaign in Belgium, June 1815",
        "kind": "map",
        "note": "REPLACED (Round 2): Replaced gravestone photo with 1210x1133 operational military map of the Waterloo campaign."
    },
    {
        "id": "r304",
        "name": "saint_helena_jamestown_map",
        "url": "https://commons.wikimedia.org/wiki/File:St_Helena%2C_by_lieut._R._P._Read._1815_-_btv1b8440642k.jpg",
        "shows": "Lieutenant R. P. Read, Geographical Plan of the Island of St. Helena (1815), showing Jamestown and Longwood, BnF Gallica",
        "kind": "map",
        "note": "REPLACED (Round 2): Replaced medal with 9598x7319 BnF Gallica 1815 British survey map of St. Helena."
    },
    {
        "id": "r316",
        "name": "invalides_dome_photo",
        "url": "https://commons.wikimedia.org/wiki/File:D%C3%B4me_des_Invalides%2C_Paris_12_March_2016.jpg",
        "shows": "Exterior view of the golden Dôme des Invalides, Paris, resting place of Emperor Napoleon",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced interior statue photo with 5472x3648 exterior photo of the golden Dôme des Invalides."
    },
    {
        "id": "r321",
        "name": "napoleon_france_flag_tricolor_still_life",
        "url": "https://commons.wikimedia.org/wiki/File:Drapeau_du_42_au_premier_empire.jpg",
        "shows": "Authentic French regimental tricolour flag of the First Empire with imperial eagle and gold laurels",
        "kind": "image",
        "note": "REPLACED (Round 2): Replaced Gillray cartoon with 2250x2107 authentic First Empire regimental flag."
    }
]

print(f"Total replacement items to process: {len(replacements)}")

# Load current requests and index
req_data = json.loads(REQUESTS_FILE.read_text(encoding='utf-8'))
idx_data = json.loads(INDEX_FILE.read_text(encoding='utf-8'))

reqs_by_id = {r['id']: r for r in req_data.get('requests', [])}

success_count = 0
failed_items = []

for item in replacements:
    rid = item['id']
    rname = item['name']
    rkind = item['kind']
    rurl = item['url']
    rshows = item['shows']
    rnote = item['note']
    
    print(f"\n==========================================")
    print(f"Processing {rid}: {rname}")
    print(f"  URL: {rurl}")
    print(f"  Kind: {rkind}")
    
    # 1. Delete old file(s) for this name across all kind dirs
    for kdir in fetch.KIND_DIRS.values():
        for old_f in (PROJ_DIR / 'assets' / kdir).glob(f"{rname}.*"):
            try:
                old_f.unlink()
                print(f"  Deleted old file: {old_f.name}")
            except Exception as e:
                print(f"  Error deleting {old_f.name}: {e}")
                
    # 2. Delete existing index entry if present
    idx_data['assets'] = [a for a in idx_data.get('assets', []) if Path(a['file']).stem != rname]
    INDEX_FILE.write_text(json.dumps(idx_data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')

    # 3. Download the new asset
    ns = argparse.Namespace(
        cmd='get',
        project=PROJECT,
        url=rurl,
        name=rname,
        kind=rkind,
        title=None,
        shows=rshows,
        source=None,
        license=None,
        credit=None,
        request=rid,
        by='downloader'
    )
    
    try:
        fetch.cmd_get(ns)
        print(f"  -> Download call completed.")
    except Exception as e:
        print(f"  -> ERROR during fetch: {e}")
        failed_items.append((rid, rname, str(e)))
        continue

    # 4. Reload index.json to find the saved file path
    idx_data = json.loads(INDEX_FILE.read_text(encoding='utf-8'))
    matching_assets = [a for a in idx_data.get('assets', []) if Path(a['file']).stem == rname]
    if not matching_assets:
        print(f"  -> ERROR: Entry for {rname} not found in index.json after fetch!")
        failed_items.append((rid, rname, "Not in index.json"))
        continue
    
    saved_file_rel = matching_assets[-1]['file']
    saved_file_abs = PROJ_DIR / saved_file_rel
    
    # 5. Verify the image opens
    try:
        with Image.open(saved_file_abs) as img:
            img.verify()
            w, h = img.size
            print(f"  -> Verified image: {w}x{h}, format: {img.format or saved_file_abs.suffix}")
    except Exception as e:
        print(f"  -> VERIFY ERROR: {e}")
        failed_items.append((rid, rname, f"Verify error: {e}"))
        continue
        
    # 6. Update requests.json
    req_obj = reqs_by_id.get(rid)
    if req_obj:
        req_obj['status'] = 'downloaded'
        req_obj['file'] = saved_file_rel
        req_obj['note'] = rnote
        REQUESTS_FILE.write_text(json.dumps(req_data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
        print(f"  -> Updated requests.json for {rid} to 'downloaded' with {saved_file_rel}.")
        success_count += 1

    time.sleep(1.2)

print("\n" + "=" * 60)
print(f"ROUND 2 REPLACEMENTS COMPLETE: {success_count} / {len(replacements)} successful.")
if failed_items:
    print("FAILED ITEMS:")
    for fid, fname, err in failed_items:
        print(f"  - {fid} {fname}: {err}")
print("=" * 60)
