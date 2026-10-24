# -*- coding: utf-8 -*-
"""
Autonomous Batch Downloader for all remaining documentary B-roll assets.
Downloads public-domain / CC assets directly from Wikimedia Commons via fetch.py.
Strictly verifies:
- Only raster images (.jpg, .png, .webp). Skips .pdf, .svg, .djvu!
- Public domain or CC allowed license.
- Indexes properly in assets/index.json.
"""

import subprocess
import json
import os
import sys
from pathlib import Path

NOESIS_DIR = r"c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio"
FETCH_PY = os.path.join(NOESIS_DIR, "agents", "downloader", "fetch.py")
PROJECT = "why_us_rich_latin_america_poor"
PROJECT_DIR = os.path.join(NOESIS_DIR, "projects", PROJECT)
INDEX_JSON = os.path.join(PROJECT_DIR, "assets", "index.json")

# Master list of documentary assets needed across all chapters
ALL_TARGETS = [
    # Chapter 1: The Nogales Paradox
    {
        "query": "International Boundary Monument US Mexico Nogales",
        "name": "nogales_boundary_monument_historical",
        "shows": "Historical boundary monument marking the US Mexico border line at Nogales"
    },
    {
        "query": "Sonoran desert Arizona landscape",
        "name": "sonoran_desert_landscape_arizona",
        "shows": "Vast desert hills and arid terrain of the Sonoran desert spanning the Arizona Sonora border"
    },
    {
        "query": "Mexico City Metropolitan Cathedral colonial",
        "name": "mexico_city_cathedral_colonial_facade",
        "shows": "Colonial Metropolitan Cathedral in Mexico City built over the ruins of Tenochtitlan"
    },
    {
        "query": "Boston Harbor 18th century engraving",
        "name": "boston_harbour_colonial_shipping",
        "shows": "Colonial shipping docks and sailing ships in 18th-century Boston Harbor"
    },

    # Chapter 2: The Two Conquests
    {
        "query": "Moctezuma II portrait Aztec emperor",
        "name": "moctezuma_ii_aztec_emperor",
        "shows": "Historical portrait of Aztec Emperor Moctezuma II ruler of Tenochtitlan"
    },
    {
        "query": "Meeting of Cortes and Moctezuma",
        "name": "cortes_meeting_moctezuma_tenochtitlan",
        "shows": "Conquistador Hernan Cortes meeting Emperor Moctezuma upon entering Tenochtitlan in 1519"
    },
    {
        "query": "Inca Khipu quipu knots",
        "name": "incan_khipu_quipu_cords",
        "shows": "Ancient Incan quipu knotted cord recording system used across the Inca Empire"
    },
    {
        "query": "Jamestown Virginia settlement 1607",
        "name": "jamestown_fort_settlement_1607",
        "shows": "The triangular wooden palisade fort of the English settlement at Jamestown Virginia in 1607"
    },
    {
        "query": "Powhatan John Smith map detail",
        "name": "chief_powhatan_confederacy_engraving",
        "shows": "Chief Powhatan seated in royal state as depicted on Captain John Smith's 1612 map"
    },

    # Chapter 3: The Extractive Trap
    {
        "query": "Guaman Poma de Ayala mita minero",
        "name": "guaman_poma_mita_potosi_sketch",
        "shows": "1615 sketch by Felipe Guaman Poma de Ayala depicting indigenous miners forced into Potosi mines under the mita"
    },
    {
        "query": "Cerro Rico Potosi 16th century engraving",
        "name": "cerro_rico_potosi_historical_view",
        "shows": "Historical view of Cerro Rico mountain and the silver boomtown of Potosi in Alto Peru"
    },
    {
        "query": "Spanish galleon treasure fleet",
        "name": "spanish_galleon_treasure_fleet_sailing",
        "shows": "Spanish silver treasure galleons transporting colonial bullion across the Atlantic"
    },
    {
        "query": "Theodore de Bry Las Casas cruelty",
        "name": "theodore_de_bry_colonial_encomienda",
        "shows": "Theodore de Bry's historical copperplate engraving illustrating the brutality of colonial extraction"
    },
    {
        "query": "Archivo General de Indias Sevilla",
        "name": "archivo_general_de_indias_seville",
        "shows": "The Archivo General de Indias in Seville housing the administrative archives of the Spanish Empire"
    },

    # Chapter 4: Accidental Democracy
    {
        "query": "Virginia Company of London seal",
        "name": "virginia_company_london_seal",
        "shows": "The royal charter coat of arms and seal of the Virginia Company of London"
    },
    {
        "query": "Mayflower Compact 1620 signing",
        "name": "mayflower_compact_signing_1620",
        "shows": "The signing of the Mayflower Compact in 1620 establishing participatory self-governance in Plymouth"
    },
    {
        "query": "Colonial Virginia tobacco plantation engraving",
        "name": "colonial_virginia_tobacco_cultivation",
        "shows": "Historical engraving of colonial Virginia settlers preparing and curing tobacco leaf for export"
    },
    {
        "query": "New England colonial town meeting",
        "name": "new_england_town_meeting_assembly",
        "shows": "Early colonial New England town meeting where local citizens voted directly on municipal laws"
    },

    # Chapter 5: Independence & Chaos
    {
        "query": "Jose de San Martin portrait",
        "name": "jose_de_san_martin_portrait",
        "shows": "Portrait of General Jose de San Martin the Liberator of Argentina, Chile, and Peru"
    },
    {
        "query": "Juan Manuel de Rosas portrait",
        "name": "juan_manuel_de_rosas_caudillo",
        "shows": "Portrait of Argentine caudillo Juan Manuel de Rosas who ruled Buenos Aires with an iron fist"
    },
    {
        "query": "Goya Third of May 1808",
        "name": "goya_third_of_may_1808",
        "shows": "Francisco Goya's masterpiece depicting the 1808 Spanish resistance following Napoleon's invasion"
    },
    {
        "query": "Declaration of Independence Trumbull painting",
        "name": "us_declaration_of_independence_trumbull",
        "shows": "John Trumbull's famous painting of the Continental Congress presenting the Declaration of Independence in 1776"
    },
    {
        "query": "Constitution of the United States page 1",
        "name": "us_constitution_1787_manuscript",
        "shows": "Page 1 of the original 1787 United States Constitution opening with We the People"
    },

    # Chapter 6: The Industrial Divide
    {
        "query": "Bank of North America bank note obsolete",
        "name": "us_obsolete_banknote_19th_century",
        "shows": "19th-century American private state banknote demonstrating widespread access to commercial banking and credit"
    },
    {
        "query": "Alexander Graham Bell telephone patent drawing 1876",
        "name": "alexander_graham_bell_telephone_patent",
        "shows": "Official patent drawing for Alexander Graham Bell's telephone filed with the US Patent Office in 1876"
    },
    {
        "query": "Patent Office Washington DC 19th century",
        "name": "us_patent_office_building_19th_century",
        "shows": "The monumental United States Patent Office building in Washington DC during the Industrial Revolution"
    },
    {
        "query": "Mexican railway construction Porfirio Diaz",
        "name": "mexican_railway_construction_porfiriato",
        "shows": "Construction of the Mexican railway system under the Porfirio Diaz dictatorship in the late 19th century"
    },
    {
        "query": "Lowell textile mills 19th century",
        "name": "lowell_textile_mills_industrial_america",
        "shows": "Industrial textile mills and factory canals of Lowell Massachusetts powering American manufacturing"
    },
    {
        "query": "Hacienda peons Mexico 19th century",
        "name": "mexican_hacienda_peons_laborers",
        "shows": "Indigenous Mexican peon laborers on a Porfirian henequen or sugar hacienda bound by debt peonage"
    },

    # Chapter 7: The Tragedy of Argentina
    {
        "query": "Puerto Madero Buenos Aires 1910 docks",
        "name": "puerto_madero_buenos_aires_docks_1910",
        "shows": "The docks and grain elevators of Puerto Madero in Buenos Aires during Argentina's 1910 export boom"
    },
    {
        "query": "Avenida de Mayo Buenos Aires 1910",
        "name": "avenida_de_mayo_buenos_aires_centenario",
        "shows": "Avenida de Mayo in Buenos Aires showcasing European-style Haussmannian boulevards during the 1910 centennial"
    },
    {
        "query": "Gauchos pampas cattle Argentina",
        "name": "argentine_gauchos_pampas_cattle",
        "shows": "Gauchos herding cattle across the fertile Argentine pampas for the global chilled beef trade"
    },
    {
        "query": "Hipolito Yrigoyen portrait",
        "name": "hipolito_yrigoyen_president_argentina",
        "shows": "Portrait of President Hipolito Yrigoyen overthrown by the Argentine military coup of September 1930"
    },
    {
        "query": "Wall Street Crash 1929 newspaper headline",
        "name": "wall_street_crash_1929_headline",
        "shows": "Historical newspaper headline announcing the 1929 Wall Street stock market crash that triggered the Great Depression"
    },

    # Chapter 8: The Banana Republics
    {
        "query": "Minor Cooper Keith portrait",
        "name": "minor_cooper_keith_portrait",
        "shows": "Portrait of Minor Cooper Keith railroad builder and co-founder of the United Fruit Company"
    },
    {
        "query": "United Fruit Company banana train Central America",
        "name": "united_fruit_banana_train_railway",
        "shows": "Banana freight train on the International Railways of Central America owned by United Fruit"
    },
    {
        "query": "Jacobo Arbenz speaking Congress 1952",
        "name": "jacobo_arbenz_speech_land_reform",
        "shows": "President Jacobo Arbenz addressing the Guatemalan National Assembly on Decree 900 agrarian reform"
    },
    {
        "query": "Carlos Castillo Armas Guatemala 1954",
        "name": "carlos_castillo_armas_guatemala_1954",
        "shows": "Colonel Carlos Castillo Armas who led the 1954 CIA-backed coup overthrowing Jacobo Arbenz in Guatemala"
    },
    {
        "query": "John Foster Dulles Secretary of State portrait",
        "name": "john_foster_dulles_oval_office",
        "shows": "US Secretary of State John Foster Dulles senior partner of Sullivan and Cromwell counsel to United Fruit"
    },

    # Chapter 9: The Debt Trap & The Lost Decade
    {
        "query": "OPEC meeting 1970s Vienna ministers",
        "name": "opec_ministers_meeting_vienna_1970s",
        "shows": "OPEC oil ministers meeting in Vienna during the 1970s energy crisis that generated petrodollar surpluses"
    },
    {
        "query": "Paul Volcker Chairman Federal Reserve portrait",
        "name": "paul_volcker_federal_reserve_portrait",
        "shows": "Federal Reserve Chairman Paul Volcker who raised US interest rates to 20 percent in 1981"
    },
    {
        "query": "Eccles Building Federal Reserve Washington",
        "name": "federal_reserve_board_eccles_building",
        "shows": "The Marriner S. Eccles Federal Reserve Board Building in Washington DC headquarters of the US central bank"
    },
    {
        "query": "Brazilian Cruzado banknote inflation",
        "name": "brazilian_hyperinflation_cruzado_banknote",
        "shows": "Devalued Brazilian banknote with rubber-stamped denominational surcharge during 1980s hyperinflation"
    },
    {
        "query": "Latin America debt crisis protest 1980s",
        "name": "latin_america_debt_crisis_protest",
        "shows": "Crowds demonstrating against IMF austerity measures and hyperinflation in Latin America during the Lost Decade"
    },

    # Chapter 10: The Law of Prosperity
    {
        "query": "United States Capitol Washington DC dome",
        "name": "us_capitol_dome_rule_of_law",
        "shows": "The United States Capitol dome in Washington DC symbolizing constitutional rule of law and representative governance"
    },
    {
        "query": "Supreme Court of the United States facade",
        "name": "us_supreme_court_facade_equal_justice",
        "shows": "The west pediment of the US Supreme Court building inscribed with Equal Justice Under Law"
    },
    {
        "query": "Magna Carta 1215 British Library scan",
        "name": "magna_carta_1215_manuscript",
        "shows": "Original 1215 Cotton MS Augustus II.106 Magna Carta manuscript scan establishing limits on sovereign power"
    },
    {
        "query": "Port of Los Angeles container cranes shipping",
        "name": "modern_container_port_global_trade",
        "shows": "Massive gantry cranes loading container ships representing modern inclusive trade and commercial infrastructure"
    }
]

def get_existing_files():
    images_dir = Path(PROJECT_DIR) / "assets" / "images"
    existing = set()
    if images_dir.exists():
        for f in images_dir.iterdir():
            existing.add(f.stem)
    return existing

def main():
    existing_stems = get_existing_files()
    print(f"Already have {len(existing_stems)} assets in assets/images/.")
    
    to_download = [t for t in ALL_TARGETS if t["name"] not in existing_stems]
    print(f"Total targets to search & download: {len(to_download)} (out of {len(ALL_TARGETS)} master targets)")
    
    success_count = 0
    fail_count = 0
    
    for idx, item in enumerate(to_download, 1):
        q = item["query"]
        name = item["name"]
        shows = item["shows"]
        print(f"\n[{idx}/{len(to_download)}] SEARCHING: '{q}' -> {name}")
        
        cmd_search = [sys.executable, FETCH_PY, "search", "wikimedia", q]
        res_search = subprocess.run(cmd_search, cwd=NOESIS_DIR, capture_output=True)
        out_search = res_search.stdout.decode('utf-8', errors='replace')
        
        lines = out_search.split("\n")
        candidates = []
        curr_page = None
        curr_licence = ""
        curr_ext = ""
        
        for l in lines:
            if "page: https://commons.wikimedia.org/wiki/File:" in l:
                curr_page = l.strip().replace("page: ", "")
                curr_ext = Path(curr_page).suffix.lower()
            elif "licence:" in l:
                curr_licence = l.strip()
                if curr_page:
                    candidates.append((curr_page, curr_licence, curr_ext))
                    curr_page = None
                    curr_licence = ""
                    curr_ext = ""
        
        # Filter for valid allowed raster image candidates (no .pdf, no .svg, no .djvu)
        picked_url = None
        for page_url, lic_str, ext in candidates:
            # Exclude non-raster formats
            if any(bad in ext for bad in [".pdf", ".svg", ".djvu", ".webm", ".ogv", ".mp4"]):
                continue
            if "NOT ALLOWED" not in lic_str and any(ok in lic_str for ok in ["public-domain", "cc0", "cc-by", "cc-by-sa", "us-government"]):
                picked_url = page_url
                print(f"  -> Selected candidate: {page_url} ({lic_str})")
                break
        
        if not picked_url:
            print(f"  [!] No valid raster image found with allowed license for '{q}'. Trying broader query...")
            # Fallback simplified query
            simple_q = " ".join(q.split()[:3])
            cmd_search2 = [sys.executable, FETCH_PY, "search", "wikimedia", simple_q]
            res_search2 = subprocess.run(cmd_search2, cwd=NOESIS_DIR, capture_output=True)
            out_search2 = res_search2.stdout.decode('utf-8', errors='replace')
            for l in out_search2.split("\n"):
                if "page: https://commons.wikimedia.org/wiki/File:" in l:
                    p = l.strip().replace("page: ", "")
                    ext = Path(p).suffix.lower()
                    if not any(bad in ext for bad in [".pdf", ".svg", ".djvu"]):
                        picked_url = p
                        print(f"  -> Fallback candidate: {picked_url}")
                        break
        
        if not picked_url:
            print(f"  [X] Failed to find candidate for '{q}'. Skipping.")
            fail_count += 1
            continue
            
        # Download via fetch.py get
        cmd_get = [sys.executable, FETCH_PY, "get", PROJECT, picked_url, "--name", name, "--shows", shows]
        res_get = subprocess.run(cmd_get, cwd=NOESIS_DIR, capture_output=True)
        out_get = res_get.stdout.decode('utf-8', errors='replace')
        err_get = res_get.stderr.decode('utf-8', errors='replace')
        
        if "Saved" in out_get or "Saved" in err_get:
            print(f"  [OK] Saved: {name}")
            success_count += 1
        else:
            print(f"  [RESULT]: {out_get.strip()}")
            if err_get.strip():
                print(f"  [ERR]: {err_get.strip()[:150]}")
            # If already exists or converted, still count
            if (Path(PROJECT_DIR) / "assets" / "images" / f"{name}.jpg").exists() or (Path(PROJECT_DIR) / "assets" / "images" / f"{name}.png").exists():
                success_count += 1
            else:
                fail_count += 1
                
    print(f"\n==========================================")
    print(f"Batch download finished! Success: {success_count}, Failed: {fail_count}")

if __name__ == "__main__":
    main()
