import os, json, sys

sys.stdout.reconfigure(encoding='utf-8')

cwd = r'c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio'
project_dir = os.path.join(cwd, 'projects', 'east_india_company')
assets_dir = os.path.join(project_dir, 'assets')
scratch_dir = os.path.join(project_dir, 'scratch')

round2_downloaded = [
    ('r015', 'company_rupee_coin_arcot', 'image'),
    ('r021', 'red_fort_delhi_early_1800s', 'image'),
    ('r050', 'roe_jahangir_audience', 'image'),
    ('r051', 'king_james_i_portrait', 'image'),
    ('r056', 'fort_st_george_madras_1700s', 'image'),
    ('r091', 'nadir_shah_sack_of_delhi_1739', 'image'),
    ('r096', 'bengal_rice_fields_company_school', 'image'),
    ('r098', 'siraj_ud_daulah_portrait', 'image'),
    ('r107', 'holwell_narrative_title_page', 'document'),
    ('r127', 'gold_mohur_shah_alam', 'image'),
    ('r132', 'clive_before_commons_inquiry_1773', 'image'),
    ('r135', 'bengal_weavers_flogged_company_gomasta', 'image'),
    ('r139', 'patna_massacre_1763_print', 'image'),
    ('r146', 'diwani_farman_1765', 'document'),
    ('r152', 'bengal_peasants_plough_company_school', 'image'),
    ('r153', 'bengal_village_granary_painting', 'image'),
    ('r157', 'hastings_letter_to_directors_1772', 'document'),
    ('r158', 'hunter_annals_rural_bengal_title', 'document'),
    ('r161', 'bengal_rice_harvest_ripe_paddy', 'image'),
    ('r163', 'calcutta_council_chamber_1770s', 'image'),
    ('r164', 'bengal_grain_merchants_baniya_painting', 'image'),
    ('r173', 'leadenhall_street_warehouses_tea', 'image'),
    ('r174', 'tea_chests_company_london_auction', 'image'),
    ('r175', 'regulating_act_1773_text', 'document'),
    ('r176', 'tea_act_1773_text', 'document'),
    ('r193', 'begums_of_awadh_faizabad_print', 'image'),
    ('r195', 'pitt_the_younger_hoppner', 'image'),
    ('r196', 'pitts_india_act_1784_text', 'document'),
    ('r204', 'burke_charges_hastings_printed_1786', 'document'),
    ('r209', 'tea_chests_loading_canton', 'image'),
    ('r212', 'ghazipur_opium_factory_print', 'image'),
    ('r233', 'map_doctrine_of_lapse_annexations', 'map'),
    ('r244', 'sikh_gurkha_regiments_1857', 'image'),
    ('r245', 'government_of_india_act_1858_text', 'document'),
    ('r246', 'queen_victoria_proclamation_1858', 'document'),
    ('r249', 'east_india_company_dissolution_1874_times', 'document'),
]

for rid, name, expected_use in round2_downloaded:
    expected_folder = expected_use + 's'
    expected_path = os.path.join(assets_dir, expected_folder, name + '.jpg')
    exists = os.path.exists(expected_path)
    sz = os.path.getsize(expected_path) if exists else 0
    
    # check other folders
    other_found = []
    for sub in ['images', 'documents', 'maps']:
        if sub != expected_folder:
            p = os.path.join(assets_dir, sub, name + '.jpg')
            if os.path.exists(p):
                other_found.append((sub, os.path.getsize(p)))
    
    print(f"{rid} {name}: expected {expected_folder} -> {'EXISTS ('+str(sz)+')' if exists else 'MISSING'}, others={other_found}")
