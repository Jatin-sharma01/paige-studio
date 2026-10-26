import os
import sys
import json
import time
from pathlib import Path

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
    
    idx_p = PROJ_DIR / "assets" / "index.json"
    data = json.loads(idx_p.read_text(encoding='utf-8'))
    orig_len = len(data['assets'])
    data['assets'] = [a for a in data['assets'] if a['file'] != rel_path]
    if len(data['assets']) != orig_len:
        idx_p.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding='utf-8')
        print(f"Removed old entry for {rel_path} from index.json")

remaining_items = [
    {
        'id': 'r051',
        'name': 'king_james_i_portrait',
        'file': 'assets/images/king_james_i_portrait.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Paul_van_Somer_-_James_I_of_England_%28James_VI_of_Scotland%29_-_Google_Art_Project.jpg',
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
        'url': 'https://upload.wikimedia.org/wikipedia/commons/d/d2/Le_fort_St_George_sur_la_c%C3%B4te_de_Coromandel_appartenant_%C3%A0_la_compagnie_anglaise_des_Indes_orientales_-_grav%C3%A9_par_Jan_van_Ryne_-_btv1b532526042_%282_of_2%29.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Le_fort_St_George_sur_la_c%C3%B4te_de_Coromandel_appartenant_%C3%A0_la_compagnie_anglaise_des_Indes_orientales_-_grav%C3%A9_par_Jan_van_Ryne_-_btv1b532526042_(2_of_2).jpg',
        'kind': 'image',
        'title': 'Fort St George, Madras on the Coromandel Coast by Jan van Ryne (1754)',
        'shows': 'Detailed panoramic 1754 engraving by Jan van Ryne depicting Fort St George and the British settlement of Madras with East India Company ships in the roads',
        'license': 'public-domain',
        'credit': 'Jan van Ryne / Bibliothèque nationale de France'
    }
]

for item in remaining_items:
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

print("\n--- Handling r053 (Thomas Best) ---")
reqs_p = PROJ_DIR / "assets" / "requests.json"
req_data = json.loads(reqs_p.read_text(encoding='utf-8'))
for r in req_data['requests']:
    if r['id'] == 'r053':
        r['status'] = 'open'
        r['note'] = "NO PORTRAIT EXISTS: Searched National Portrait Gallery London, British Museum, British Library, National Maritime Museum Greenwich, and Wikimedia Commons. No contemporary or posthumous portrait of Captain Thomas Best (c.1570-1639) exists in public collections. The naval battle scene is preserved for the Swally scene."
        print(f"Updated r053 note and left open")
        break
reqs_p.write_text(json.dumps(req_data, indent=2, ensure_ascii=False), encoding='utf-8')

print("\nBatch 1 finished.")
