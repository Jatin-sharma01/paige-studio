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
    
    idx_p = PROJ_DIR / "assets" / "index.json"
    data = json.loads(idx_p.read_text(encoding='utf-8'))
    orig_len = len(data['assets'])
    data['assets'] = [a for a in data['assets'] if a['file'] != rel_path]
    if len(data['assets']) != orig_len:
        idx_p.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding='utf-8')
        print(f"Removed old entry for {rel_path} from index.json")

batch2_items = [
    {
        'id': 'r091',
        'name': 'nadir_shah_sack_of_delhi_1739',
        'file': 'assets/images/nadir_shah_sack_of_delhi_1739.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/d/d1/Nadir_Shah_ordering_a_general_massacre.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Nadir_Shah_ordering_a_general_massacre.jpg',
        'kind': 'image',
        'title': 'Nadir Shah ordering a general massacre in Delhi (1739) by Hakim Muhammad Khan',
        'shows': 'Mughal-style historical painting by Hakim Muhammad Khan depicting Persian conqueror Nadir Shah seated on the terrace of the Sunehri Masjid in Chandni Chowk, drawing his sword to order the sack and general massacre (qatl-e-aam) of Delhi in March 1739',
        'license': 'public-domain',
        'credit': 'Hakim Muhammad Khan / Public domain'
    },
    {
        'id': 'r096',
        'name': 'bengal_rice_fields_company_school',
        'file': 'assets/images/bengal_rice_fields_company_school.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/4/48/Rice_harvest_in_1790s_India.gif',
        'source': 'https://commons.wikimedia.org/wiki/File:Rice_harvest_in_1790s_India.gif',
        'kind': 'image',
        'title': 'Rice cultivation and harvest in Bengal (1790s) by Frans Balthazar Solvyns',
        'shows': 'Late 18th-century coloured etching by Frans Balthazar Solvyns titled Riz depicting Bengali agricultural workers harvesting and processing rice in pools beside thatched village cottages, palm trees, and lush green paddy fields',
        'license': 'public-domain',
        'credit': 'Frans Balthazar Solvyns / Public domain'
    },
    {
        'id': 'r098',
        'name': 'siraj_ud_daulah_portrait',
        'file': 'assets/images/siraj_ud_daulah_portrait.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/d/d5/Siraj-ud-Daula%2C_Subedar_of_Bengal.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Siraj-ud-Daula,_Subedar_of_Bengal.jpg',
        'kind': 'image',
        'title': 'Nawab Siraj-ud-Daula, Subedar of Bengal (18th century Murshidabad miniature)',
        'shows': '18th-century Murshidabad Kalam miniature painting from the Bihar Museum depicting Nawab Siraj-ud-Daula of Bengal seated in regal court dress on a terrace listening to music with a female companion',
        'license': 'cc-by-sa',
        'credit': 'SpeakingArch / Bihar Museum / CC BY-SA 4.0'
    },
    {
        'id': 'r107',
        'name': 'holwell_narrative_title_page',
        'file': 'assets/images/holwell_narrative_title_page.jpg',
        'url': 'https://archive.org/download/nby_452859/Holwell_GenuineNarrative.jpg',
        'source': 'https://archive.org/details/nby_452859',
        'kind': 'image',
        'title': "Title page of J. Z. Holwell's 'A Genuine Narrative of the Deplorable Deaths... in the Black Hole' (1758)",
        'shows': "Printed title page of John Zephaniah Holwell's first edition pamphlet 'A Genuine Narrative of the Deplorable Deaths of the English Gentlemen, and others, who were suffocated in the Black Hole in Fort-William, at Calcutta' published in London by A. Millar in 1758",
        'license': 'public-domain',
        'credit': 'Internet Archive / Newberry Library / Public domain'
    }
]

for item in batch2_items:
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

print("\n--- Handling r108 (Roger Drake) ---")
reqs_p = PROJ_DIR / "assets" / "requests.json"
req_data = json.loads(reqs_p.read_text(encoding='utf-8'))
for r in req_data['requests']:
    if r['id'] == 'r108':
        r['status'] = 'open'
        r['note'] = "NO PORTRAIT EXISTS: Searched National Portrait Gallery London, British Museum, British Library, Victoria and Albert Museum, and Wikimedia Commons. No contemporary or posthumous individual portrait of Governor Roger Drake (c. 1722-1766) exists in public collections. Only private family conversation pieces exist."
        print(f"Updated r108 note and left open")
        break
reqs_p.write_text(json.dumps(req_data, indent=2, ensure_ascii=False), encoding='utf-8')

print("\nBatch 2 finished.")
