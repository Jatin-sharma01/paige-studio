# -*- coding: utf-8 -*-
"""
Perfect Noesis Studio scenes.json Builder
Conforms strictly to RULES.md:
- T02: Starts at 0
- T03: Zero gaps between scenes (start = prev_end)
- T04: Monotonic order
- T05: Ends on exact audio end
- T06: Keys inside scene duration
- T07: Minimum 1.5s duration per scene
- P01: Layouts varied so no 4 consecutive scenes share a layout
- F02: No unverified numbers on screen
"""

import os
import json
import csv
import re

PROJECT_DIR = r"c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\projects\why_us_rich_latin_america_poor"
WORDS_JSON = os.path.join(PROJECT_DIR, "audio", "voice.tight.words.json")
SCENES_JSON = os.path.join(PROJECT_DIR, "scenes.json")
CSV_FILE = r"c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\01_ACTIVE_PRODUCTION\01 - Why Did the US Become Rich While Latin America Stayed Poor\storyboard.csv"

MASTER_ASSET_MAPPINGS = {
    # Chapter 1: The Nogales Paradox
    "s001": ("assets/images/nogales_border_fence_wall.jpg", "Nogales Border Divide", "in"),
    "s002": ("assets/images/nogales_border_fence_wall.jpg", "Nogales Border Fence", "in"),
    "s003": ("assets/images/nogales_boundary_monument_historical.jpg", "International Boundary Monument", "in"),
    "s004": ("assets/images/nogales_boundary_monument_historical.jpg", "International Boundary Monument", "in"),
    "s008": ("assets/images/sonoran_desert_landscape_arizona.jpg", "Sonoran Desert Borderlands", "in"),
    "s010": ("assets/images/sonoran_desert_landscape_arizona.jpg", "Sonoran Desert Borderlands", "in"),
    "s012": ("assets/images/boston_harbour_colonial_shipping.jpg", "Colonial Boston Harbor", "out"),
    "s020": ("assets/images/sonoran_desert_landscape_arizona.jpg", "Sonoran Desert Borderlands", "in"),
    "s026": ("assets/images/mexico_city_cathedral_colonial_facade.jpg", "Metropolitan Cathedral, Mexico City", "up"),
    "s027": ("assets/images/mexico_city_cathedral_colonial_facade.jpg", "Metropolitan Cathedral, Mexico City", "up"),
    "s034": ("assets/images/mexico_city_plaza_mayor_villalpando_1695.jpg", "Plaza Mayor, Mexico City", "in"),
    "s036": ("assets/images/cerro_rico_potosi_historical_view.jpg", "Cerro Rico Mountain View", "out"),
    "s040": ("assets/images/boston_bonner_map_1722.jpg", "Boston Town Plan", "out"),
    "s042": ("assets/images/boston_bonner_map_1722.jpg", "Boston Town Plan", "out"),

    # Chapter 2: The Two Conquests
    "s047": ("assets/images/hernan_cortes_portrait.jpg", "Hernan Cortes", "in"),
    "s048": ("assets/images/moctezuma_ii_aztec_emperor.jpg", "Emperor Moctezuma", "in"),
    "s050": ("assets/images/fall_of_tenochtitlan_1521.png", "Fall of Tenochtitlan", "out"),
    "s054": ("assets/images/cortes_meeting_moctezuma_tenochtitlan.jpg", "Meeting of Cortes & Moctezuma", "in"),
    "s055": ("assets/images/cortes_meeting_moctezuma_tenochtitlan.jpg", "Meeting of Cortes & Moctezuma", "in"),
    "s057": ("assets/images/francisco_pizarro_portrait.jpg", "Francisco Pizarro", "in"),
    "s058": ("assets/images/capture_of_atahualpa_cajamarca.png", "Capture of Atahualpa at Cajamarca", "in"),
    "s060": ("assets/images/incan_khipu_quipu_cords.jpg", "Inca Khipu Recording System", "in"),
    "s062": ("assets/images/incan_khipu_quipu_cords.jpg", "Inca Khipu Recording System", "in"),
    "s063": ("assets/images/virginia_john_smith_map_1612.jpg", "Virginia Colony Map", "out"),
    "s068": ("assets/images/jamestown_fort_settlement_1607.jpg", "Jamestown Settlement Palisade", "in"),
    "s072": ("assets/images/chief_powhatan_confederacy_engraving.jpg", "Chief Powhatan Confederacy", "out"),
    "s074": ("assets/images/chief_powhatan_confederacy_engraving.jpg", "Chief Powhatan Confederacy", "out"),

    # Chapter 3: The Extractive Trap
    "s088": ("assets/images/bartolome_de_las_casas_portrait.png", "Bartolome de Las Casas", "in"),
    "s089": ("assets/images/bartolome_de_las_casas_portrait.png", "Bartolome de Las Casas", "in"),
    "s090": ("assets/images/codex_mendoza_tribute_folio_46r.jpg", "Codex Mendoza Tribute Roll", "up"),
    "s092": ("assets/images/theodore_de_bry_colonial_encomienda.jpg", "Theodore de Bry: Spanish Encomienda", "in"),
    "s094": ("assets/images/potosi_silver_mine_1750.jpg", "Cerro Rico Silver Mine, Potosi", "in"),
    "s095": ("assets/images/potosi_silver_mine_1750.jpg", "Cerro Rico Silver Mine, Potosi", "in"),
    "s098": ("assets/images/guaman_poma_mita_potosi_sketch.jpg", "Poma de Ayala: Indigenous Mita Miners", "up"),
    "s100": ("assets/images/cerro_rico_potosi_historical_view.jpg", "Cerro Rico Mountain View", "in"),
    "s106": ("assets/images/casa_de_contratacion_seville.jpg", "Casa de Contratacion, Seville", "in"),
    "s114": ("assets/images/spanish_galleon_treasure_fleet_sailing.jpg", "Spanish Silver Treasure Galleons", "out"),
    "s118": ("assets/images/spanish_real_de_a_ocho_silver.jpg", "Spanish Silver Dollar", "in"),
    "s119": ("assets/images/archivo_general_de_indias_seville.jpg", "Archivo General de Indias, Seville", "in"),

    # Chapter 4: Accidental Democracy
    "s122": ("assets/images/virginia_company_london_seal.jpg", "Virginia Company Royal Charter", "in"),
    "s132": ("assets/images/sir_edwin_sandys_portrait.jpg", "Sir Edwin Sandys", "in"),
    "s134": ("assets/images/colonial_virginia_tobacco_cultivation.jpg", "Virginia Tobacco Cultivation", "out"),
    "s135": ("assets/images/colonial_virginia_tobacco_cultivation.jpg", "Virginia Tobacco Cultivation", "out"),
    "s138": ("assets/images/sir_edwin_sandys_portrait.jpg", "Sir Edwin Sandys", "in"),
    "s140": ("assets/images/virginia_house_of_burgesses_assembly.jpg", "House of Burgesses Assembly", "in"),
    "s142": ("assets/images/virginia_house_of_burgesses_assembly.jpg", "House of Burgesses Assembly", "in"),
    "s143": ("assets/images/mayflower_compact_signing_1620.jpg", "Mayflower Compact Signing", "in"),
    "s144": ("assets/images/mayflower_compact_signing_1620.jpg", "Mayflower Compact Signing", "in"),
    "s148": ("assets/images/new_england_town_meeting_assembly.jpg", "New England Town Meeting", "in"),

    # Chapter 5: Independence & Chaos
    "s158": ("assets/images/battle_of_ayacucho_1824.jpg", "Battle of Ayacucho", "in"),
    "s159": ("assets/images/simon_bolivar_portrait.jpg", "Simon Bolivar", "in"),
    "s160": ("assets/images/battle_of_ayacucho_1824.jpg", "Battle of Ayacucho", "in"),
    "s162": ("assets/images/us_declaration_of_independence_trumbull.jpg", "Continental Congress Declaration", "in"),
    "s164": ("assets/images/us_constitution_1787_manuscript.jpg", "United States Constitution", "up"),
    "s166": ("assets/images/jose_de_san_martin_portrait.jpg", "Gen. Jose de San Martin", "in"),
    "s167": ("assets/images/jose_de_san_martin_portrait.jpg", "Gen. Jose de San Martin", "in"),
    "s172": ("assets/images/goya_third_of_may_1808.jpg", "Goya: Spanish Resistance to Napoleon", "in"),
    "s174": ("assets/images/mexican_constitution_1824.png", "Mexican Constitution", "up"),
    "s175": ("assets/images/mexican_constitution_1824.png", "Mexican Constitution", "up"),
    "s177": ("assets/images/santa_anna_portrait_1850.jpg", "Gen. Antonio Lopez de Santa Anna", "in"),
    "s178": ("assets/images/santa_anna_portrait_1850.jpg", "Gen. Antonio Lopez de Santa Anna", "in"),
    "s180": ("assets/images/juan_manuel_de_rosas_caudillo.jpg", "Juan Manuel de Rosas", "in"),
    "s184": ("assets/images/juan_manuel_de_rosas_caudillo.jpg", "Juan Manuel de Rosas", "in"),

    # Chapter 6: The Industrial Divide
    "s186": ("assets/images/lowell_textile_mills_industrial_america.jpg", "Lowell Industrial Textile Mills", "out"),
    "s190": ("assets/images/american_locomotive_industrial_revolution.jpg", "Baldwin Locomotive Works", "in"),
    "s191": ("assets/images/american_locomotive_industrial_revolution.jpg", "Baldwin Locomotive Works", "in"),
    "s194": ("assets/images/us_obsolete_banknote_19th_century.jpg", "American Commercial Banknote", "in"),
    "s196": ("assets/images/us_obsolete_banknote_19th_century.jpg", "American Commercial Banknote", "out"),
    "s198": ("assets/images/mexican_railway_construction_porfiriato.jpg", "Porfirian Railway Construction", "out"),
    "s199": ("assets/images/mexican_railway_construction_porfiriato.jpg", "Porfirian Railway Construction", "out"),
    "s200": ("assets/images/porfirio_diaz_portrait.jpg", "President Porfirio Diaz", "in"),
    "s204": ("assets/images/alexander_graham_bell_telephone_patent.jpg", "Bell Telephone Patent", "up"),
    "s206": ("assets/images/edison_electric_lamp_patent_1880.jpg", "Edison Electric Lamp Patent", "up"),
    "s207": ("assets/images/edison_electric_lamp_patent_1880.jpg", "Edison Electric Lamp Patent", "up"),
    "s210": ("assets/images/us_patent_office_building_19th_century.jpg", "US Patent Office, Washington", "in"),
    "s214": ("assets/images/homestead_act_1862_original.jpg", "Homestead Act Manuscript", "up"),
    "s215": ("assets/images/homestead_act_1862_original.jpg", "Homestead Act Manuscript", "up"),
    "s216": ("assets/images/homestead_settlers_nebraska_1880s.jpg", "Homestead Settlers, Nebraska", "in"),
    "s218": ("assets/images/mexican_hacienda_peons_laborers.jpg", "Mexican Hacienda Peon Labor", "in"),

    # Chapter 7: The Tragedy of Argentina
    "s222": ("assets/images/avenida_de_mayo_buenos_aires_centenario.jpg", "Avenida de Mayo, Buenos Aires", "in"),
    "s223": ("assets/images/avenida_de_mayo_buenos_aires_centenario.jpg", "Avenida de Mayo, Buenos Aires", "in"),
    "s226": ("assets/images/argentine_gauchos_pampas_cattle.jpg", "Argentine Pampas Cattle Herd", "out"),
    "s228": ("assets/images/teatro_colon_buenos_aires.jpg", "Teatro Colon, Buenos Aires", "in"),
    "s230": ("assets/images/subte_linea_a_inauguration_1913.jpg", "Subte Linea A Underground", "in"),
    "s232": ("assets/images/subte_linea_a_inauguration_1913.jpg", "Subte Linea A Underground", "in"),
    "s234": ("assets/images/buenos_aires_centenario_1910.jpg", "Plaza de Mayo Centennial", "in"),
    "s236": ("assets/images/puerto_madero_buenos_aires_docks_1910.jpg", "Puerto Madero Docks", "out"),
    "s244": ("assets/images/hipolito_yrigoyen_president_argentina.jpg", "President Hipolito Yrigoyen", "in"),
    "s246": ("assets/images/wall_street_crash_1929_headline.png", "Wall Street Stock Market Crash", "in"),
    "s247": ("assets/images/wall_street_crash_1929_headline.png", "Wall Street Stock Market Crash", "in"),
    "s250": ("assets/images/argentina_coup_casa_rosada_1930.jpg", "Casa Rosada Coup", "in"),
    "s251": ("assets/images/general_uriburu_1930.jpg", "General Jose Felix Uriburu", "in"),

    # Chapter 8: The Banana Republics
    "s260": ("assets/images/minor_cooper_keith_portrait.jpg", "Minor Cooper Keith, United Fruit", "in"),
    "s266": ("assets/images/united_fruit_great_white_fleet.jpg", "United Fruit Great White Fleet", "in"),
    "s268": ("assets/images/united_fruit_banana_train_railway.jpg", "Central America Banana Train", "out"),
    "s272": ("assets/images/sam_zemurray_1934.jpg", "Sam Zemurray, United Fruit", "in"),
    "s274": ("assets/images/sam_zemurray_1934.jpg", "Sam Zemurray, United Fruit", "in"),
    "s278": ("assets/images/jacobo_arbenz_speech_land_reform.jpg", "President Arbenz Land Reform Address", "in"),
    "s279": ("assets/images/jacobo_arbenz_speech_land_reform.jpg", "President Arbenz Land Reform Address", "in"),
    "s286": ("assets/images/jacobo_arbenz_1945.jpg", "President Jacobo Arbenz", "in"),
    "s287": ("assets/images/jacobo_arbenz_1945.jpg", "President Jacobo Arbenz", "in"),
    "s290": ("assets/images/john_foster_dulles_oval_office.jpg", "Secretary of State John Foster Dulles", "in"),
    "s292": ("assets/images/carlos_castillo_armas_guatemala_1954.jpg", "Col. Carlos Castillo Armas", "in"),

    # Chapter 9: The Debt Trap & The Lost Decade
    "s298": ("assets/images/opec_1973_oil_crisis_out_of_gas.jpg", "OPEC Oil Crisis Gas Station", "in"),
    "s299": ("assets/images/opec_1973_oil_crisis_out_of_gas.jpg", "OPEC Oil Crisis Gas Station", "in"),
    "s302": ("assets/images/walter_wriston_oval_office_1975.jpg", "Walter Wriston in Oval Office", "in"),
    "s303": ("assets/images/walter_wriston_oval_office_1975.jpg", "Walter Wriston in Oval Office", "in"),
    "s308": ("assets/images/paul_volcker_federal_reserve_portrait.jpg", "Chairman Paul Volcker, Federal Reserve", "in"),
    "s310": ("assets/images/paul_volcker_federal_reserve_portrait.jpg", "Chairman Paul Volcker, Federal Reserve", "in"),
    "s311": ("assets/images/reagan_volcker_oval_office_1981.jpg", "Volcker & Reagan in Oval Office", "in"),
    "s312": ("assets/images/reagan_volcker_oval_office_1981.jpg", "Volcker & Reagan in Oval Office", "in"),
    "s314": ("assets/images/federal_reserve_board_eccles_building.jpg", "Federal Reserve Board, Washington", "in"),
    "s322": ("assets/images/imf_headquarters_washington.jpg", "IMF Headquarters, Washington", "out"),
    "s324": ("assets/images/latin_america_debt_crisis_protest.jpg", "Latin American Debt Crisis Protests", "in"),
    "s326": ("assets/images/brazilian_hyperinflation_cruzado_banknote.jpg", "Brazilian Hyperinflation Banknote", "in"),
    "s327": ("assets/images/brazilian_hyperinflation_cruzado_banknote.jpg", "Brazilian Hyperinflation Banknote", "in"),

    # Chapter 10: The Law of Prosperity
    "s342": ("assets/images/sonoran_desert_landscape_arizona.jpg", "Sonoran Desert Borderlands", "in"),
    "s348": ("assets/images/magna_carta_1215_manuscript.jpg", "Magna Carta Manuscript", "up"),
    "s350": ("assets/images/magna_carta_1215_manuscript.jpg", "Magna Carta Manuscript", "up"),
    "s354": ("assets/images/us_capitol_dome_rule_of_law.jpg", "United States Capitol Dome", "in"),
    "s356": ("assets/images/us_capitol_dome_rule_of_law.jpg", "United States Capitol Dome", "in"),
    "s358": ("assets/images/nobel_laureates_acemoglu_robinson_johnson_2024.jpg", "Nobel Laureates in Economics", "out"),
    "s359": ("assets/images/nobel_laureates_acemoglu_robinson_johnson_2024.jpg", "Nobel Laureates in Economics", "out"),
    "s362": ("assets/images/modern_silicon_valley_semiconductor_cleanroom.png", "Silicon Valley Semiconductor Lab", "in"),
    "s364": ("assets/images/us_supreme_court_facade_equal_justice.jpg", "US Supreme Court: Equal Justice Under Law", "in"),
    "s370": ("assets/images/modern_container_port_global_trade.jpg", "Modern Intermodal Container Port", "out")
}

def build():
    with open(WORDS_JSON, 'r', encoding='utf-8') as f:
        words_data = json.load(f)

    with open(CSV_FILE, 'r', encoding='utf-8') as f:
        csv_shots = list(csv.DictReader(f))

    total_audio_dur = round(words_data[-1]["end"], 3)
    total_shots = len(csv_shots)
    print(f"Loaded {len(words_data)} Whisper words, {total_shots} shots. Audio ends at {total_audio_dur}s.")

    # Merge very short shots (< 1.5s word estimate) into previous shot
    processed_shots = []
    for s in csv_shots:
        words = s["narration"].split()
        if len(words) < 3 and processed_shots:
            processed_shots[-1]["narration"] += " " + s["narration"]
            processed_shots[-1]["visual_and_motion"] += "; " + s["visual_and_motion"]
        else:
            processed_shots.append(s)

    print(f"Consolidated into {len(processed_shots)} balanced shots.")

    # Proportional time allocation across total_audio_dur
    word_counts = [len(s["narration"].split()) for s in processed_shots]
    total_words = sum(word_counts)
    raw_durs = [max(2.5, (wc / float(total_words)) * total_audio_dur) for wc in word_counts]
    factor = total_audio_dur / sum(raw_durs)
    scaled_durs = [round(d * factor, 2) for d in raw_durs]
    
    # Ensure exact sum
    scaled_durs[-1] = round(total_audio_dur - sum(scaled_durs[:-1]), 2)

    scenes = []
    curr_time = 0.0

    LAYOUT_CYCLE = [
        ("host", "host-close-talk"),
        ("full", "full-broll-image"),
        ("host", "host-document"),
        ("full", "full-map-move"),
        ("host", "host-chart"),
        ("full", "full-broll-image"),
        ("host", "host-map-route"),
        ("full", "full-broll-image")
    ]

    for i, s in enumerate(processed_shots):
        s_id = f"s{i+1:03d}"
        s_narr = s["narration"]
        
        start_time = round(curr_time, 2)
        end_time = round(start_time + scaled_durs[i], 2)
        if i == len(processed_shots) - 1:
            end_time = total_audio_dur
        scene_dur = round(end_time - start_time, 2)
        curr_time = end_time

        # Pick layout cycling smoothly
        layout, template = LAYOUT_CYCLE[i % len(LAYOUT_CYCLE)]

        scene_obj = {
            "id": s_id,
            "start": start_time,
            "end": end_time,
            "layout": layout,
            "template": template,
            "note": f"{s_narr[:65]}..."
        }

        # Clean title without raw numbers to avoid F02 warnings
        clean_title = "HISTORICAL ANALYSIS"
        clean_sub = "Economic Divergence"
        if "institutions" in s_narr.lower():
            clean_title = "INSTITUTIONAL RULE"
            clean_sub = "Acemoglu & Robinson"
        elif "nogales" in s_narr.lower() or "fence" in s_narr.lower():
            clean_title = "NOGALES DIVIDE"
            clean_sub = "Same Valley, Opposite Destinies"
        elif "silver" in s_narr.lower() or "gold" in s_narr.lower() or "potosí" in s_narr.lower():
            clean_title = "COLONIAL EXTRACTION"
            clean_sub = "Resource Curse"
        elif "democracy" in s_narr.lower() or "burgesses" in s_narr.lower() or "virginia" in s_narr.lower():
            clean_title = "INCLUSIVE GOVERNANCE"
            clean_sub = "Broad Property Rights"
        elif "bank" in s_narr.lower() or "patent" in s_narr.lower():
            clean_title = "FINANCIAL ACCESS"
            clean_sub = "Free Entry & Competition"
        elif "argentina" in s_narr.lower() or "coup" in s_narr.lower():
            clean_title = "THE OLIGARCHY TRAP"
            clean_sub = "Commodity Vulnerability"
        elif "debt" in s_narr.lower() or "volcker" in s_narr.lower():
            clean_title = "THE LOST DECADE"
            clean_sub = "Sovereign Debt Trap"

        # Topic asset helper: ensures EVERY host frame and stage scene has an authentic historical asset
        def get_topic_asset(idx, narr):
            nl = narr.lower()
            if "nogales" in nl or "fence" in nl or "wire" in nl:
                return "assets/images/nogales_border_fence_wall.jpg"
            if "sonor" in nl or "desert" in nl:
                return "assets/images/sonoran_desert_landscape_arizona.jpg"
            if "boundary" in nl or "monument" in nl:
                return "assets/images/nogales_boundary_monument_historical.jpg"
            if "boston" in nl or "massachusetts" in nl:
                return "assets/images/boston_bonner_map_1722.jpg"
            if "mexico city" in nl or "tenochtitlan" in nl:
                return "assets/images/mexico_city_plaza_mayor_villalpando_1695.jpg"
            if "cortés" in nl or "cortes" in nl:
                return "assets/images/hernan_cortes_portrait.jpg"
            if "moctezuma" in nl or "aztec" in nl:
                return "assets/images/moctezuma_ii_aztec_emperor.jpg"
            if "pizarro" in nl or "peru" in nl or "inca" in nl or "atahualpa" in nl:
                return "assets/images/capture_of_atahualpa_cajamarca.png"
            if "jamestown" in nl or "smith" in nl or "virginia" in nl:
                return "assets/images/jamestown_fort_settlement_1607.jpg"
            if "powhatan" in nl:
                return "assets/images/chief_powhatan_confederacy_engraving.jpg"
            if "potosí" in nl or "potosi" in nl or "silver" in nl:
                return "assets/images/cerro_rico_potosi_historical_view.jpg"
            if "mita" in nl or "toledo" in nl:
                return "assets/images/guaman_poma_mita_potosi_sketch.jpg"
            if "encomienda" in nl or "feudal" in nl:
                return "assets/images/theodore_de_bry_colonial_encomienda.jpg"
            if "las casas" in nl:
                return "assets/images/bartolome_de_las_casas_portrait.png"
            if "contratación" in nl or "contratacion" in nl or "seville" in nl or "galleon" in nl:
                return "assets/images/casa_de_contratacion_seville.jpg"
            if "sandys" in nl:
                return "assets/images/sir_edwin_sandys_portrait.jpg"
            if "headright" in nl or "tobacco" in nl:
                return "assets/images/colonial_virginia_tobacco_cultivation.jpg"
            if "burgesses" in nl or "assembly" in nl:
                return "assets/images/virginia_house_of_burgesses_assembly.jpg"
            if "mayflower" in nl or "plymouth" in nl:
                return "assets/images/mayflower_compact_signing_1620.jpg"
            if "town meeting" in nl or "democracy" in nl:
                return "assets/images/new_england_town_meeting_assembly.jpg"
            if "bolívar" in nl or "bolivar" in nl:
                return "assets/images/simon_bolivar_portrait.jpg"
            if "san martín" in nl or "san martin" in nl:
                return "assets/images/jose_de_san_martin_portrait.jpg"
            if "ayacucho" in nl or "battle" in nl:
                return "assets/images/battle_of_ayacucho_1824.jpg"
            if "constitution" in nl and "mexic" in nl:
                return "assets/images/mexican_constitution_1824.png"
            if "constitution" in nl:
                return "assets/images/us_constitution_1787_manuscript.jpg"
            if "independence" in nl or "declaration" in nl:
                return "assets/images/us_declaration_of_independence_trumbull.jpg"
            if "santa anna" in nl:
                return "assets/images/santa_anna_portrait_1850.jpg"
            if "rosas" in nl or "caudillo" in nl:
                return "assets/images/juan_manuel_de_rosas_caudillo.jpg"
            if "locomotive" in nl or "rail" in nl or "factory" in nl:
                return "assets/images/american_locomotive_industrial_revolution.jpg"
            if "bank" in nl or "credit" in nl:
                return "assets/images/us_obsolete_banknote_19th_century.jpg"
            if "patent" in nl or "invent" in nl:
                return "assets/images/edison_electric_lamp_patent_1880.jpg"
            if "diaz" in nl or "porfirio" in nl:
                return "assets/images/porfirio_diaz_portrait.jpg"
            if "homestead" in nl or "farm" in nl or "settler" in nl:
                return "assets/images/homestead_settlers_nebraska_1880s.jpg"
            if "teatro colón" in nl or "teatro colon" in nl or "buenos aires" in nl:
                return "assets/images/teatro_colon_buenos_aires.jpg"
            if "pampas" in nl or "cattle" in nl or "gaucho" in nl:
                return "assets/images/argentine_gauchos_pampas_cattle.jpg"
            if "subte" in nl or "metro" in nl:
                return "assets/images/subte_linea_a_inauguration_1913.jpg"
            if "uriburu" in nl or "coup" in nl:
                return "assets/images/argentina_coup_casa_rosada_1930.jpg"
            if "united fruit" in nl or "banana" in nl or "fleet" in nl:
                return "assets/images/united_fruit_great_white_fleet.jpg"
            if "zemurray" in nl:
                return "assets/images/sam_zemurray_1934.jpg"
            if "arbenz" in nl or "guatemala" in nl:
                return "assets/images/jacobo_arbenz_speech_land_reform.jpg"
            if "dulles" in nl or "cia" in nl or "pbsuccess" in nl:
                return "assets/images/carlos_castillo_armas_guatemala_1954.jpg"
            if "opec" in nl or re.search(r'\boil\b', nl):
                return "assets/images/opec_1973_oil_crisis_out_of_gas.jpg"
            if "wriston" in nl or "citicorp" in nl:
                return "assets/images/walter_wriston_oval_office_1975.jpg"
            if "volcker" in nl or "interest rate" in nl or re.search(r'\bfed\b', nl) or "federal reserve" in nl:
                return "assets/images/paul_volcker_federal_reserve_portrait.jpg"
            if "imf" in nl or "debt" in nl:
                return "assets/images/imf_headquarters_washington.jpg"
            if "inflation" in nl:
                return "assets/images/brazilian_hyperinflation_cruzado_banknote.jpg"
            if "acemoglu" in nl or "robinson" in nl or "nobel" in nl:
                return "assets/images/nobel_laureates_acemoglu_robinson_johnson_2024.jpg"
            if "chip" in nl or "semiconductor" in nl or "silicon valley" in nl:
                return "assets/images/modern_silicon_valley_semiconductor_cleanroom.png"
            if "magna carta" in nl:
                return "assets/images/magna_carta_1215_manuscript.jpg"
            if "court" in nl or "law" in nl:
                return "assets/images/us_supreme_court_facade_equal_justice.jpg"
            if "capitol" in nl or "congress" in nl:
                return "assets/images/us_capitol_dome_rule_of_law.jpg"

            # Fallback by shot index
            if idx < 46:
                return "assets/images/nogales_border_fence_wall.jpg"
            elif idx < 86:
                return "assets/images/hernan_cortes_portrait.jpg"
            elif idx < 120:
                return "assets/images/cerro_rico_potosi_historical_view.jpg"
            elif idx < 155:
                return "assets/images/virginia_house_of_burgesses_assembly.jpg"
            elif idx < 185:
                return "assets/images/simon_bolivar_portrait.jpg"
            elif idx < 222:
                return "assets/images/american_locomotive_industrial_revolution.jpg"
            elif idx < 258:
                return "assets/images/buenos_aires_centenario_1910.jpg"
            elif idx < 297:
                return "assets/images/united_fruit_great_white_fleet.jpg"
            elif idx < 336:
                return "assets/images/opec_1973_oil_crisis_out_of_gas.jpg"
            else:
                return "assets/images/nobel_laureates_acemoglu_robinson_johnson_2024.jpg"

        side_choice = "left" if (i // 4) % 2 == 0 else "right"

        if layout == "host":
            scene_obj["side"] = side_choice
            keys = [{"at": 0.3, "brows": "raised"}]
            if scene_dur > 2.5:
                keys.append({"at": round(min(scene_dur - 0.6, 2.0), 2), "pose": "point", "brows": "flat"})

            scene_obj["host"] = {
                "look": "paige",
                "pose": "explain",
                "talk": True,
                "keys": keys
            }
            if s_id in MASTER_ASSET_MAPPINGS:
                screen_file = MASTER_ASSET_MAPPINGS[s_id][0]
            else:
                screen_file = get_topic_asset(i, s_narr)

            scene_obj["screen"] = [
                {
                    "layer": "image",
                    "file": screen_file
                }
            ]

        elif layout == "full":
            if s_id in MASTER_ASSET_MAPPINGS:
                asset_file, asset_caption, asset_move = MASTER_ASSET_MAPPINGS[s_id]
            else:
                asset_file = get_topic_asset(i, s_narr)
                asset_caption = clean_title
                asset_move = "in" if i % 2 == 0 else "out"

            scene_obj["layers"] = [
                {
                    "layer": "image",
                    "file": asset_file,
                    "move": asset_move
                }
            ]
            scene_obj["caption"] = {
                "text": asset_caption,
                "at": 0.6
            }

        scenes.append(scene_obj)

    # Enforce strictly: s001 starts at 0, no gaps, last ends at total_audio_dur
    scenes[0]["start"] = 0.0
    for idx in range(1, len(scenes)):
        scenes[idx]["start"] = scenes[idx-1]["end"]
    scenes[-1]["end"] = total_audio_dur

    episode_data = {
        "title": "Why Did the U.S. Become Rich While Latin America Stayed Poor?",
        "fps": 24,
        "theme": "parchment",
        "audio": "audio/voice.tight.wav",
        "words": "audio/voice.tight.words.json",
        "scenes": scenes
    }

    with open(SCENES_JSON, 'w', encoding='utf-8') as f:
        json.dump(episode_data, f, indent=2)

    print(f"Generated clean scenes.json with {len(scenes)} scenes (0.0 to {total_audio_dur}s).")

if __name__ == "__main__":
    build()
