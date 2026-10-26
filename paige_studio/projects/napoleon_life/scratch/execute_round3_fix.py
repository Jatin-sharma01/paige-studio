import os
import sys
import json
import subprocess
from pathlib import Path
from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')

REPO_ROOT = Path("c:/Users/user/Documents/GitHub/MS-paint-Video-Workflow")
PAIGE_STUDIO = REPO_ROOT / "paige_studio"
PROJECT_DIR = PAIGE_STUDIO / "projects" / "napoleon_life"
IMAGES_DIR = PROJECT_DIR / "assets" / "images"
REQUESTS_FILE = PROJECT_DIR / "assets" / "requests.json"
INDEX_FILE = PROJECT_DIR / "assets" / "index.json"

DOWNLOADS = [
    {
        "id": "r060",
        "name": "augereau_portrait",
        "url": "https://commons.wikimedia.org/wiki/File:Louis-l201opold_boilly_portrait_de_charles_pierre_fran231ois_augereau120624%29.jpg",
        "shows": "Portrait of Marshal Pierre Augereau in uniform by Louis-Léopold Boilly",
        "note": "REPLACED (Round 3): Replaced unrecognisable Carnavalet portrait with 2347x3200 Louis-Léopold Boilly oil portrait of Marshal Pierre Augereau in uniform."
    },
    {
        "id": "r063",
        "name": "montenotte_battle_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Bataille_de_Montenotte_le_23_germinal_an_IV_-_Bonaparte_G%C3%A9n%C3%A9ral_en_Chef._D%C3%A9route_complette_des_ennemis,_avec_perte_de_4000_hommes_dont_2500_prisonniers,_prise_de_plusieurs_Drapeaux_et_Canons_-_estampe_-_btv1b6953502q.jpg",
        "shows": "Contemporary hand-coloured print of the Battle of Montenotte, 12 April 1796, showing General Bonaparte directing French troops",
        "note": "REPLACED (Round 3): Replaced Carnavalet bronze medal with 5608x4840 contemporary hand-coloured print from BnF Gallica of the Battle of Montenotte."
    },
    {
        "id": "r065",
        "name": "milan_entry_napoleon_1796",
        "url": "https://commons.wikimedia.org/wiki/File:Napoleone_entra_a_Milano_Bagetti.jpg",
        "shows": "Watercolour by Giuseppe Pietro Bagetti showing Napoleon's army entering Milan on 15 May 1796",
        "note": "REPLACED (Round 3): Replaced Carnavalet bronze medal with 4606x3057 Giuseppe Pietro Bagetti watercolour of Napoleon entering Milan."
    },
    {
        "id": "r089",
        "name": "cairo_entry_1798_painting",
        "url": "https://commons.wikimedia.org/wiki/File:Pierre-Narcisse_Gu%C3%A9rin_-_Bonaparte_fait_grace_aux_revolutes_du_Caire_23._Octobre_1798.jpg",
        "shows": "Oil painting by Pierre-Narcisse Guérin showing General Bonaparte in Cairo in 1798 pardoning the city's rebels",
        "note": "REPLACED (Round 3): Replaced Gérôme bronze/gilt equestrian statuette photo with 3200x2150 Pierre-Narcisse Guérin oil painting at Versailles of Bonaparte in Cairo."
    },
    {
        "id": "r155",
        "name": "boulogne_camp_1805_print",
        "url": "https://commons.wikimedia.org/wiki/File:Vue_du_port_et_rade_de_Boulogne_prise_au_moment_du_d%C3%A9part_de_la_flotille,_le_16_ao%C3%BBt_1803_-_estampe_-_btv1b8413175b.jpg",
        "shows": "Contemporary print of the Camp of Boulogne showing the Grande Armée encampment and invasion flotilla in August 1803",
        "note": "REPLACED (Round 3): Replaced Carnavalet bronze medal with 7936x6160 BnF Gallica contemporary print of the Camp of Boulogne and invasion flotilla."
    }
]

ALL_TARGETS = [d["name"] for d in DOWNLOADS] + ["muiron_portrait"]

print("Step 1: Deleting old files from assets/images/...")
for name in ALL_TARGETS:
    p = IMAGES_DIR / f"{name}.jpg"
    if p.exists():
        p.unlink()
        print(f"  Deleted: {p.name}")
    else:
        print(f"  Not present on disk: {p.name}")

print("\nStep 2: Downloading 5 replacements via fetch.py...")
for item in DOWNLOADS:
    cmd = [
        sys.executable,
        "agents/downloader/fetch.py",
        "get",
        "napoleon_life",
        item["url"],
        "--name", item["name"],
        "--shows", item["shows"],
        "--request", item["id"]
    ]
    print(f"Running: {' '.join(cmd)}")
    res = subprocess.run(cmd, cwd=PAIGE_STUDIO, capture_output=True, text=True, encoding='utf-8')
    if res.returncode != 0:
        print(f"ERROR downloading {item['name']}: {res.stderr}\n{res.stdout}")
        sys.exit(1)
    else:
        print(f"  Success: {item['name']}")
        print(f"  Output: {res.stdout.strip()}")

print("\nStep 3: Verifying downloaded images with PIL...")
for item in DOWNLOADS:
    p = IMAGES_DIR / f"{item['name']}.jpg"
    if not p.exists():
        print(f"ERROR: {p} does not exist!")
        sys.exit(1)
    with Image.open(p) as img:
        img.verify()
    with Image.open(p) as img:
        w, h = img.size
        fmt = img.format
        print(f"  Verified {p.name}: {w}x{h} ({fmt}, {p.stat().st_size:,} bytes)")
        if w < 1600 and h < 1600:
            print(f"  WARNING: {p.name} is smaller than 1600px quality bar!")

print("\nStep 4: Updating requests.json...")
req_data = json.loads(REQUESTS_FILE.read_text(encoding='utf-8'))
req_map = {r["id"]: r for r in req_data["requests"]}

for item in DOWNLOADS:
    r = req_map.get(item["id"])
    if r:
        r["status"] = "downloaded"
        r["file"] = f"assets/images/{item['name']}.jpg"
        r["shows"] = item["shows"]
        r["note"] = item["note"]
        print(f"  Updated request {item['id']} -> downloaded")

# Handle r071 (muiron_portrait)
r071 = req_map.get("r071")
if r071:
    r071["status"] = "open"
    r071["file"] = None
    r071["shows"] = ""
    r071["note"] = (
        "ROUND 3: Request left open. Extensive museum and archive research (Louvre, Versailles, BnF Gallica, Joconde) "
        "confirms no painted or engraved lifetime portrait of Jean-Baptiste Muiron exists. Muiron died at age 22 at Arcole in 1796 "
        "before individual officer portraits were widely commissioned under the Empire. The only dedicated official portrait in "
        "French national collections is Auguste-Marie Taunay's 1803 marble portrait bust at Versailles (MV 524), but statues/sculptures "
        "are strictly prohibited by project guidelines. Previous battle scene submissions (Horace Vernet Arcole bridge mêlée) were "
        "rejected as not showing an individual portrait."
    )
    print("  Updated request r071 -> open with detailed explanation")

REQUESTS_FILE.write_text(json.dumps(req_data, indent=2, ensure_ascii=False) + "\n", encoding='utf-8')
print("  Saved requests.json")

print("\nStep 5: Cleaning up index.json (ensuring no muiron_portrait entry)...")
idx_data = json.loads(INDEX_FILE.read_text(encoding='utf-8'))
original_count = len(idx_data.get("assets", []))
idx_data["assets"] = [a for a in idx_data.get("assets", []) if "muiron_portrait" not in a.get("file", "")]
new_count = len(idx_data["assets"])
if original_count != new_count:
    INDEX_FILE.write_text(json.dumps(idx_data, indent=2, ensure_ascii=False) + "\n", encoding='utf-8')
    print(f"  Removed muiron_portrait entry from index.json (count: {original_count} -> {new_count})")
else:
    print("  No muiron_portrait entry in index.json")

print("\nDone!")
