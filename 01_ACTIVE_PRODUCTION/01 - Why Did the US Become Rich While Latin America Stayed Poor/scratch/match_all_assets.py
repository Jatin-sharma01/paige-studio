import json

with open(r'c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\projects\why_us_rich_latin_america_poor\scenes.json', encoding='utf-8') as f:
    data = json.load(f)

scenes = data['scenes']

asset_targets = [
    ("boston_bonner_map_1722.jpg", ["boston", "seaside village", "seven thousand"]),
    ("mexico_city_plaza_mayor_villalpando_1695.jpg", ["mexico city was a bustling", "cathedrals", "thriving universities"]),
    ("fall_of_tenochtitlan_1521.png", ["fall of tenochtitlan", "five hundred men", "sixteen horses", "cortés landed"]),
    ("spanish_real_de_a_ocho_silver.jpg", ["flowed across the atlantic", "silver boom", "spanish empire", "piece of eight"]),
    ("casa_de_contratacion_seville.jpg", ["casa de contratación", "seville", "monopoly", "royal grant"]),
    ("virginia_house_of_burgesses_assembly.jpg", ["house of burgesses", "first general assembly", "legislative"]),
    ("battle_of_ayacucho_1824.jpg", ["wars of independence", "wars raged for fifteen years", "ayacucho"]),
    ("mexican_constitution_1824.png", ["constitution", "fifty different governments", "1824"]),
    ("homestead_settlers_nebraska_1880s.jpg", ["sod house", "family", "settlers", "hundred and sixty acres", "yeoman"]),
    ("american_locomotive_industrial_revolution.jpg", ["railroads", "factories", "locomotives", "industrial"]),
    ("teatro_colon_buenos_aires.jpg", ["teatro colón", "opera house", "extravagant party", "paris of south america"]),
    ("subte_linea_a_inauguration_1913.jpg", ["subway", "underground railway", "subte", "infrastructure"]),
    ("argentina_coup_casa_rosada_1930.jpg", ["presidential palace", "shattered", "casa rosada", "generals marched"]),
    ("united_fruit_great_white_fleet.jpg", ["white fleet", "steamship", "great white", "banana republic"]),
    ("opec_1973_oil_crisis_out_of_gas.jpg", ["oil crisis", "opec", "petrodollars", "1973"]),
    ("imf_headquarters_washington.jpg", ["international monetary fund", "imf", "austerity", "structural adjustment"]),
    ("modern_silicon_valley_semiconductor_cleanroom.png", ["silicon valley", "innovation", "technology", "patents"])
]

for asset_file, kws in asset_targets:
    matched = []
    for s in scenes:
        note = s.get('note', '').lower()
        if any(k in note for k in kws):
            matched.append((s['id'], s['layout'], s['template'], s['note'][:60]))
    print(f"\n{asset_file}:")
    for m in matched[:3]:
        print(f"  {m[0]} [{m[1]} / {m[2]}]: {m[3]}")
