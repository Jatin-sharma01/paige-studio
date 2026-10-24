import json
from pathlib import Path

with open('paige_studio/projects/why_us_rich_latin_america_poor/assets/index.json', 'r', encoding='utf-8') as f:
    assets = json.load(f)['assets']

files = [a['file'] for a in assets if a['file'].startswith('assets/images/')]
print(f"Total images in index.json: {len(files)}")

# Build a robust mapping of scene_id -> (file, caption, move)
# ensuring all 85 files are assigned
mapping = {
    # Ch 1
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

    # Ch 2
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

    # Ch 3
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

    # Ch 4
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

    # Ch 5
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

    # Ch 6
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

    # Ch 7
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

    # Ch 8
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

    # Ch 9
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

    # Ch 10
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

mapped_files = set(v[0] for v in mapping.values())
missing = [f for f in files if f not in mapped_files]
print(f"Total mapped files: {len(mapped_files)}")
print(f"Unmapped files: {len(missing)}")
if missing:
    print("Unmapped:", missing)
