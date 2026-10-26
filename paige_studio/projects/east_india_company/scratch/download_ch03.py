import sys
from pathlib import Path
import time
from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')

# Ensure fetch can be imported
fetch_dir = Path(r"C:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\agents\downloader")
sys.path.insert(0, str(fetch_dir))
import fetch

class Args:
    def __init__(self, **kwargs):
        self.project = 'east_india_company'
        self.kind = 'image'
        self.by = 'Antigravity'
        for k, v in kwargs.items():
            setattr(self, k, v)

items = [
    {
        'request': 'r048',
        'name': 'jahangir_preferring_sufi_to_kings_bichitr',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Bichitr_-_Jahangir_Preferring_a_Sufi_Shaikh_to_Kings%2C_from_the_St._Petersburg_album_-_Google_Art_Project.jpg/1920px-Bichitr_-_Jahangir_Preferring_a_Sufi_Shaikh_to_Kings%2C_from_the_St._Petersburg_album_-_Google_Art_Project.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Bichitr_-_Jahangir_Preferring_a_Sufi_Shaikh_to_Kings,_from_the_St._Petersburg_album_-_Google_Art_Project.jpg',
        'title': 'Jahangir Preferring a Sufi Shaikh to Kings by Bichitr',
        'shows': 'Mughal Emperor Jahangir preferring a Sufi Shaikh to kings, with King James I of England depicted on the left, miniature by Bichitr, ca. 1620',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r049',
        'name': 'thomas_roe_portrait',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Sir_Thomas_Roe_by_Michiel_Jansz._van_Miereveldt.jpg/1920px-Sir_Thomas_Roe_by_Michiel_Jansz._van_Miereveldt.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Sir_Thomas_Roe_by_Michiel_Jansz._van_Miereveldt.jpg',
        'title': 'Sir Thomas Roe by Michiel Jansz van Miereveldt',
        'shows': 'Sir Thomas Roe, English diplomat and ambassador to the court of Mughal Emperor Jahangir, portrait by Michiel Jansz van Miereveldt, c. 1640',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r050',
        'name': 'roe_jahangir_audience',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/d/d4/Jahangir_investing_a_courtier_with_a_robe_of_honour_watched_by_Sir_Thomas_Roe,_English_ambassador_to_the_court_of_Jahangir_at_Agra_from_1615-18,_and_others.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Jahangir_investing_a_courtier_with_a_robe_of_honour_watched_by_Sir_Thomas_Roe,_English_ambassador_to_the_court_of_Jahangir_at_Agra_from_1615-18,_and_others.jpg',
        'title': 'Jahangir and Sir Thomas Roe at Agra',
        'shows': 'Sir Thomas Roe, English ambassador from King James I, standing in audience before Mughal Emperor Jahangir at Agra, contemporary Mughal miniature painting, 1615-1618',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r051',
        'name': 'king_james_i_portrait',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/King_James_I_of_England_and_VI_of_Scotland_by_Arnold_van_Brounckhorst.jpg/1920px-King_James_I_of_England_and_VI_of_Scotland_by_Arnold_van_Brounckhorst.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:King_James_I_of_England_and_VI_of_Scotland_by_Arnold_van_Brounckhorst.jpg',
        'title': 'King James I of England by Arnold van Brounckhorst',
        'shows': 'King James I of England and VI of Scotland, portrait by Arnold van Brounckhorst, National Portrait Gallery',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r052',
        'name': 'battle_of_swally_1612_painting',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/A_Fight_for_three_Days_between_two_English_East-India-Ships%2C_%26_four_Portugueze-Gallions_%26_24_Frigats.jpg/1920px-A_Fight_for_three_Days_between_two_English_East-India-Ships%2C_%26_four_Portugueze-Gallions_%26_24_Frigats.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:A_Fight_for_three_Days_between_two_English_East-India-Ships,_&_four_Portugueze-Gallions_&_24_Frigats.jpg',
        'title': 'Battle of Swally Hole 1612 engraving',
        'shows': 'The naval Battle of Swally Hole off Surat in 1612 between two English East India Company ships and Portuguese galleons, line engraving by William Rayner, 1738',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r053',
        'name': 'thomas_best_portrait',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/a/ab/The_capture_of_the_Portuguese_carrack_of_St._Thom%C3%A9.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:The_capture_of_the_Portuguese_carrack_of_St._Thom%C3%A9.jpg',
        'title': 'The East India Company Red Dragon capturing Portuguese carrack',
        'shows': 'The East India Company flagship Red Dragon in sea combat capturing a Portuguese carrack, engraving by Floris Balthasarsz van Berckenrode, 1605, Rijksmuseum',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r054',
        'name': 'surat_view_1600s',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/AMH-6840-KB_View_of_Suratte.jpg/1920px-AMH-6840-KB_View_of_Suratte.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:AMH-6840-KB_View_of_Suratte.jpg',
        'title': 'View of Surat 17th century',
        'shows': 'Panoramic view of the city and port of Surat on the Tapti River in Gujarat, from the Atlas Blaeu-Van der Hem, 17th century',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r055',
        'name': 'surat_english_factory_house',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Old_English_Factory%2C_Surat.jpg/1920px-Old_English_Factory%2C_Surat.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Old_English_Factory,_Surat.jpg',
        'title': 'Old English Factory Surat',
        'shows': 'The fortified English factory and trading lodge at Surat, established under imperial Mughal farman',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r056',
        'name': 'fort_st_george_madras_1700s',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Le_fort_St_George_sur_la_c%C3%B4te_de_Coromandel_appartenant_%C3%A0_la_compagnie_anglaise_des_Indes_orientales_-_grav%C3%A9_par_Jan_van_Ryne_-_btv1b532526042_%282_of_2%29.jpg/1920px-Le_fort_St_George_sur_la_c%C3%B4te_de_Coromandel_appartenant_%C3%A0_la_compagnie_anglaise_des_Indes_orientales_-_grav%C3%A9_par_Jan_van_Ryne_-_btv1b532526042_%282_of_2%29.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Le_fort_St_George_sur_la_c%C3%B4te_de_Coromandel_appartenant_%C3%A0_la_compagnie_anglaise_des_Indes_orientales_-_grav%C3%A9_par_Jan_van_Ryne_-_btv1b532526042_(2_of_2).jpg',
        'title': 'Fort St George Madras 1754 by Jan van Ryne',
        'shows': 'Fort St George on the Coromandel Coast at Madras belonging to the English East India Company, line engraving by Jan van Ryne, 1754',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r057',
        'name': 'madras_plan_1700',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/3/31/Plan_of_Fort_St_George_and_the_City_of_Madras_1726.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Plan_of_Fort_St_George_and_the_City_of_Madras_1726.jpg',
        'title': 'Plan of Fort St George and the City of Madras 1726',
        'shows': 'Plan and layout of Fort St George and the White and Black towns of Madras, published 1726',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r058',
        'name': 'catherine_of_braganza_portrait',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Portrait_of_Catherine_of_Braganza._Wellcome_M0010292.jpg/1920px-Portrait_of_Catherine_of_Braganza._Wellcome_M0010292.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Portrait_of_Catherine_of_Braganza._Wellcome_M0010292.jpg',
        'title': 'Portrait of Catherine of Braganza',
        'shows': 'Portrait of Catherine of Braganza, Queen consort of England whose marriage dowry transferred Bombay to the British Crown, engraving after Dirk Stoop',
        'license': 'cc-by',
        'credit': 'Wellcome Collection'
    },
    {
        'request': 'r059',
        'name': 'charles_ii_portrait_wright',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/King_Charles_II_by_John_Michael_Wright_or_studio.jpg/1920px-King_Charles_II_by_John_Michael_Wright_or_studio.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:King_Charles_II_by_John_Michael_Wright_or_studio.jpg',
        'title': 'King Charles II by John Michael Wright',
        'shows': 'King Charles II of England in coronation regalia, who leased Bombay to the East India Company for £10 gold per year in 1668, portrait by John Michael Wright',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r060',
        'name': 'bombay_island_1670s_map',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/0/04/Map_of_Mumbai%2C_1672.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Map_of_Mumbai,_1672.jpg',
        'title': 'Map of Mumbai 1672 by John Fryer',
        'shows': 'Early English map of Bombay and its environs around 1672 by Dr John Fryer, showing the original archipelago before land reclamation',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r061',
        'name': 'bombay_castle_1700s_view',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/b/b3/Ships_in_Bombay_Harbour%2C_1731.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Ships_in_Bombay_Harbour,_1731.jpg',
        'title': 'Ships in Bombay Harbour 1731',
        'shows': 'Ships and East Indiamen anchored in Bombay Harbour with Bombay Castle in the background, 1731',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r062',
        'name': 'fort_william_calcutta_van_ryne_1754',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/c/c7/%22A_Perspective_View_of_Fort_William%22_by_Jan_Van_Ryne%2C_1754.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:%22A_Perspective_View_of_Fort_William%22_by_Jan_Van_Ryne,_1754.jpg',
        'title': 'A Perspective View of Fort William by Jan Van Ryne 1754',
        'shows': 'A Perspective View of Fort William in the Kingdom of Bengal belonging to the East India Company, line engraving by Jan van Ryne, 1754',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r063',
        'name': 'job_charnock_mausoleum_calcutta',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/f/ff/The_Mausoleum_of_Job_Charnak_within_the_compound_of_St._John%27s_Church.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:The_Mausoleum_of_Job_Charnak_within_the_compound_of_St._John%27s_Church.jpg',
        'title': 'Mausoleum of Job Charnock St Johns Church Kolkata',
        'shows': 'The stone mausoleum of Job Charnock, founder of English Calcutta, erected in St John\'s Churchyard, Kolkata',
        'license': 'cc-by-sa',
        'credit': 'DeepanjanGhosh / Wikimedia Commons'
    },
    {
        'request': 'r064',
        'name': 'indian_chintz_palampore_1700s',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/WLA_vanda_Quilted_bedcover_Coromandel_Coast_for_the_Western_market.jpg/1920px-WLA_vanda_Quilted_bedcover_Coromandel_Coast_for_the_Western_market.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:WLA_vanda_Quilted_bedcover_Coromandel_Coast_for_the_Western_market.jpg',
        'title': 'Indian chintz palampore Coromandel Coast 18th century',
        'shows': 'Indian painted and dyed cotton palampore (chintz bedcover) with Tree of Life motif, Coromandel Coast for European export, 18th century, Victoria and Albert Museum',
        'license': 'cc-by-sa',
        'credit': 'Victoria and Albert Museum / WLA'
    },
    {
        'request': 'r065',
        'name': 'dacca_muslin_painting',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Renaldis_muslin_woman.jpg/1920px-Renaldis_muslin_woman.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Renaldis_muslin_woman.jpg',
        'title': 'Muslim Lady Reclining in Dhaka Muslin by Francesco Renaldi 1789',
        'shows': 'Muslim Lady in Dhaka wearing sheer Bengali muslin gown, oil painting by Francesco Renaldi, 1789',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r066',
        'name': 'calico_craze_london_print',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Child%27s_Dress_%28England%29%2C_early_18th_century_%28CH_18562161%29.jpg/1920px-Child%27s_Dress_%28England%29%2C_early_18th_century_%28CH_18562161%29.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Child%27s_Dress_(England),_early_18th_century_(CH_18562161).jpg',
        'title': 'Child\'s Dress in Indian Calico early 18th century',
        'shows': 'Child\'s dress made of imported Indian printed calico cotton, England, early 18th century, Cooper Hewitt Smithsonian Design Museum',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r067',
        'name': 'indian_weavers_village_1700s',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/An_Indian_weaver_and_his_wife.jpg/1920px-An_Indian_weaver_and_his_wife.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:An_Indian_weaver_and_his_wife.jpg',
        'title': 'An Indian weaver and his wife at the loom',
        'shows': 'An Indian weaver and his wife at the pit loom, Company School gouache painting, 18th century, National Museum of Denmark',
        'license': 'public-domain',
        'credit': ''
    }
]

for it in items:
    print(f"\nProcessing {it['request']} ({it['name']})...")
    args = Args(**it)
    try:
        fetch.cmd_get(args)
    except Exception as e:
        print(f"ERROR downloading {it['request']}: {e}")
    time.sleep(1.0)

print("\nDone downloading ch03 items.")
