import os
import sys
import json
import time
from pathlib import Path
from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')

PROJ_DIR = Path(r"C:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\projects\east_india_company")
sys.path.insert(0, r"C:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\agents\downloader")
import fetch

class Args:
    def __init__(self, **kwargs):
        self.project = 'east_india_company'
        self.kind = 'image'
        self.by = 'Antigravity'
        for k, v in kwargs.items():
            setattr(self, k, v)

def remove_existing(rel_path):
    p = PROJ_DIR / rel_path
    if p.exists():
        p.unlink()
        print(f"Deleted existing file: {rel_path}")
    
    # Remove from index.json
    idx_p = PROJ_DIR / "assets" / "index.json"
    data = json.loads(idx_p.read_text(encoding='utf-8'))
    orig_len = len(data['assets'])
    data['assets'] = [a for a in data['assets'] if a['file'] != rel_path]
    if len(data['assets']) != orig_len:
        idx_p.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding='utf-8')
        print(f"Removed old entry for {rel_path} from index.json")

batch1_items = [
    {
        'id': 'r015',
        'name': 'company_rupee_coin_arcot',
        'file': 'assets/images/company_rupee_coin_arcot.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/1/18/Two_silver_rupee_coins_from_the_Bengal_Presidency%2C_during_the_reign_of_Shah_Alam_II_in_Company_Raj%2C_minted_in_Old_Calcutta_Mint%2C_photographed_from_a_personal_collection_in_West_Bengal%2C_India%2C_by_Yogabrata_Chakraborty_on_August_19%2C_2023.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Two_silver_rupee_coins_from_the_Bengal_Presidency,_during_the_reign_of_Shah_Alam_II_in_Company_Raj,_minted_in_Old_Calcutta_Mint,_photographed_from_a_personal_collection_in_West_Bengal,_India,_by_Yogabrata_Chakraborty_on_August_19,_2023.jpg',
        'kind': 'image',
        'title': 'Silver Rupee Coins of Company Raj (Old Calcutta Mint)',
        'shows': 'High-resolution clean photograph of the obverse and reverse of two silver rupee coins struck in the name of Shah Alam II by the East India Company at the Old Calcutta Mint',
        'license': 'cc-by-sa',
        'credit': 'Yogabrata Chakraborty / Wikimedia Commons'
    },
    {
        'id': 'r021',
        'name': 'red_fort_delhi_early_1800s',
        'file': 'assets/images/red_fort_delhi_early_1800s.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/e/e7/The_Lahore_Gate%2C_detail_from_the_%27The_Delhi_Panorama%27%2C_by_Mazhar_Ali_Khan%2C_1846.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:The_Lahore_Gate,_detail_from_the_%27The_Delhi_Panorama%27,_by_Mazhar_Ali_Khan,_1846.jpg',
        'kind': 'image',
        'title': 'The Lahore Gate of the Red Fort, Delhi by Mazhar Ali Khan (1846)',
        'shows': 'Company School watercolor detail by Mazhar Ali Khan (1846) depicting the fortified Lahore Gate and octagonal towers of the Mughal Red Fort in Delhi',
        'license': 'public-domain',
        'credit': 'Mazhar Ali Khan / British Library'
    },
    {
        'id': 'r050',
        'name': 'roe_jahangir_audience',
        'file': 'assets/images/roe_jahangir_audience.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/c/c1/%27Abid._Jahangir_Receives_Prince_Khurram%2C_Ajmer%2C_April_1616_Folio_192v_from_the_Windsor_Padshahnama%2C_ca._1635-36_The_Royal_Library%2C_Windsor_Castle.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:\'Abid._Jahangir_Receives_Prince_Khurram,_Ajmer,_April_1616_Folio_192v_from_the_Windsor_Padshahnama,_ca._1635-36_The_Royal_Library,_Windsor_Castle.jpg',
        'kind': 'image',
        'title': 'Jahangir in Darbar at Ajmer (April 1616) by \'Abid',
        'shows': 'Imperial Mughal painting by \'Abid from the Windsor Padshahnama showing Emperor Jahangir holding darbar at Ajmer in April 1616 during Sir Thomas Roe\'s embassy',
        'license': 'public-domain',
        'credit': '\'Abid / Royal Collection Trust, Windsor Castle'
    },
    {
        'id': 'r051',
        'name': 'king_james_i_portrait',
        'file': 'assets/images/king_james_i_portrait.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Paul_van_Somer_-_James_I_of_England_%28James_VI_of_Scotland%29_-_Google_Art_Project.jpg/1920px-Paul_van_Somer_-_James_I_of_England_%28James_VI_of_Scotland%29_-_Google_Art_Project.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Paul_van_Somer_-_James_I_of_England_(James_VI_of_Scotland)_-_Google_Art_Project.jpg',
        'kind': 'image',
        'title': 'King James I of England by Paul van Somer (1620)',
        'shows': 'Full-length oil portrait of adult King James I of England by Paul van Somer (1620) standing in ermine coronation robes beside the royal crown and orb',
        'license': 'public-domain',
        'credit': 'Paul van Somer / Google Art Project / Royal Collection'
    },
    {
        'id': 'r056',
        'name': 'fort_st_george_madras_1700s',
        'file': 'assets/images/fort_st_george_madras_1700s.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Le_fort_St_George_sur_la_c%C3%B4te_de_Coromandel_appartenant_%C3%A0_la_compagnie_anglaise_des_Indes_orientales_-_grav%C3%A9_par_Jan_van_Ryne_-_btv1b532526042_%282_of_2%29.jpg/1920px-Le_fort_St_George_sur_la_c%C3%B4te_de_Coromandel_appartenant_%C3%A0_la_compagnie_anglaise_des_Indes_orientales_-_grav%C3%A9_par_Jan_van_Ryne_-_btv1b532526042_%282_of_2%29.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Le_fort_St_George_sur_la_c%C3%B4te_de_Coromandel_appartenant_%C3%A0_la_compagnie_anglaise_des_Indes_orientales_-_grav%C3%A9_par_Jan_van_Ryne_-_btv1b532526042_(2_of_2).jpg',
        'kind': 'image',
        'title': 'Fort St George, Madras on the Coromandel Coast by Jan van Ryne (1754)',
        'shows': 'Detailed panoramic 1754 engraving by Jan van Ryne depicting Fort St George and the British settlement of Madras with East India Company ships in the roads',
        'license': 'public-domain',
        'credit': 'Jan van Ryne / Bibliothèque nationale de France'
    }
]

print("=== Executing Batch 1 Replacements ===")
for item in batch1_items:
    print(f"\n--- Processing {item['id']}: {item['name']} ---")
    remove_existing(item['file'])
    args = Args(
        request=item['id'],
        name=item['name'],
        url=item['url'],
        source=item['source'],
        kind=item['kind'],
        title=item['title'],
        shows=item['shows'],
        license=item['license'],
        credit=item['credit']
    )
    fetch.cmd_get(args)
    time.sleep(1.5)

# For r053 (Thomas Best): update request note and leave open
print("\n--- Handling r053 (Thomas Best) ---")
reqs_p = PROJ_DIR / "assets" / "requests.json"
req_data = json.loads(reqs_p.read_text(encoding='utf-8'))
for r in req_data['requests']:
    if r['id'] == 'r053':
        r['status'] = 'open'
        r['note'] = "NO PORTRAIT EXISTS: Searched National Portrait Gallery London, British Museum, British Library, National Maritime Museum Greenwich, and Wikimedia Commons. No contemporary or posthumous portrait of Captain Thomas Best (c.1570-1639) exists in public collections. The naval battle scene is preserved for the Swally scene."
        print(f"Updated r053 note and left open: {r['note']}")
        break
reqs_p.write_text(json.dumps(req_data, indent=2, ensure_ascii=False), encoding='utf-8')

print("\nBatch 1 completed.")
