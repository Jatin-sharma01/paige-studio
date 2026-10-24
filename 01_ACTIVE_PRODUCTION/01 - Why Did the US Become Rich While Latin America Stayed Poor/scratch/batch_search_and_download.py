import subprocess
import json
import re
import sys
import os
from pathlib import Path

NOESIS_DIR = r"c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio"
FETCH_PY = os.path.join(NOESIS_DIR, "agents", "downloader", "fetch.py")
PROJECT = "why_us_rich_latin_america_poor"

# Key queries with target asset name and description
TARGET_ITEMS = [
    {
        "query": "Casa de Contratacion Sevilla",
        "name": "casa_de_contratacion_seville",
        "shows": "Historical depiction of the Casa de Contratacion in Seville which monopolized all colonial trade"
    },
    {
        "query": "Fall of Tenochtitlan",
        "name": "fall_of_tenochtitlan_1521",
        "shows": "Historical painting of the siege and fall of Tenochtitlan to Spanish conquistadors in August 1521"
    },
    {
        "query": "Patrick Henry in the House of Burgesses NARA",
        "name": "virginia_house_of_burgesses_assembly",
        "shows": "The Virginia House of Burgesses convening, the first representative legislative assembly in the Americas"
    },
    {
        "query": "Battle of Ayacucho 1824",
        "name": "battle_of_ayacucho_1824",
        "shows": "The Battle of Ayacucho in 1824, the decisive battle of the Latin American wars of independence"
    },
    {
        "query": "Constitucion de Mexico 1824",
        "name": "mexican_constitution_1824",
        "shows": "Title page of the Federal Constitution of the United Mexican States of 1824"
    },
    {
        "query": "Solomon Butcher sod house",
        "name": "homestead_settlers_nebraska_1880s",
        "shows": "Yeoman homestead family in front of their sod house on the Great Plains under the Homestead Act"
    },
    {
        "query": "Baldwin Locomotive Works",
        "name": "american_locomotive_industrial_revolution",
        "shows": "Steam locomotives under construction inside the Baldwin Locomotive Works during the Industrial Revolution"
    },
    {
        "query": "Plaza de Mayo Subte linea A en 1913",
        "name": "subte_linea_a_inauguration_1913",
        "shows": "Inauguration of Subte Linea A in Buenos Aires in 1913, the first underground railway in Latin America"
    },
    {
        "query": "Golpe de Estado en Argentina en 1930",
        "name": "argentina_coup_casa_rosada_1930",
        "shows": "Military forces and tanks outside Casa Rosada during the September 1930 Argentine coup"
    },
    {
        "query": "United Fruit Great White Fleet Menu 1935",
        "name": "united_fruit_great_white_fleet",
        "shows": "United Fruit Company Great White Fleet refrigerated steamship carrying bananas"
    },
    {
        "query": "Banana plantation loading steamship",
        "name": "banana_plantation_workers_loading",
        "shows": "Central American plantation laborers carrying and loading green banana bunches for export"
    },
    {
        "query": "1973 oil crisis gas station line",
        "name": "opec_oil_crisis_gas_station_1973",
        "shows": "Cars queued at an American gasoline station during the 1973 OPEC oil shock that created petrodollars"
    },
    {
        "query": "Nobel Prize medal economics",
        "name": "nobel_prize_medal_economics",
        "shows": "The Nobel Memorial Prize in Economic Sciences medal celebrating institutional economics"
    },
    {
        "query": "Semiconductor manufacturing cleanroom",
        "name": "modern_silicon_valley_semiconductor_cleanroom",
        "shows": "Cleanroom wafer manufacturing in modern Silicon Valley representing inclusive innovation"
    }
]

print(f"Starting batch search & download for {len(TARGET_ITEMS)} key documentary assets...")

for item in TARGET_ITEMS:
    q = item["query"]
    name = item["name"]
    shows = item["shows"]
    print(f"\n==========================================")
    print(f"SEARCHING: '{q}' -> {name}")
    
    cmd_search = [sys.executable, FETCH_PY, "search", "wikimedia", q]
    res_search = subprocess.run(cmd_search, cwd=NOESIS_DIR, capture_output=True)
    out_search = res_search.stdout.decode('utf-8', errors='replace')
    
    lines = out_search.split("\n")
    found_url = None
    for idx, l in enumerate(lines):
        if "page: https://commons.wikimedia.org/wiki/File:" in l:
            page_url = l.strip().replace("page: ", "")
            # Check license on subsequent lines
            licence_line = ""
            for sub_l in lines[idx:idx+5]:
                if "licence:" in sub_l:
                    licence_line = sub_l
                    break
            if "NOT ALLOWED" not in licence_line and ("public-domain" in licence_line or "cc0" in licence_line or "cc-by" in licence_line or "cc-by-sa" in licence_line):
                found_url = page_url
                print(f"FOUND: {found_url} ({licence_line.strip()})")
                break
    
    if not found_url:
        print(f"No suitable allowed license found for '{q}'. Skipping...")
        continue
    
    # Run fetch.py get
    cmd_get = [sys.executable, FETCH_PY, "get", PROJECT, found_url, "--name", name, "--shows", shows]
    res_get = subprocess.run(cmd_get, cwd=NOESIS_DIR, capture_output=True)
    out_get = res_get.stdout.decode('utf-8', errors='replace')
    err_get = res_get.stderr.decode('utf-8', errors='replace')
    print(f"RESULT: {out_get.strip()}")
    if err_get.strip():
        print(f"ERR: {err_get.strip()[:100]}")

print("\nBatch download complete!")
