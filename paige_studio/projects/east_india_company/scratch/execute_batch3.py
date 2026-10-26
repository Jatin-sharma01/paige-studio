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
        self.request = kwargs.get('request', None)
        self.date_of_work = ''
        self.credit = ''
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

batch3_items = [
    {
        'id': 'r127',
        'name': 'gold_mohur_shah_alam',
        'file': 'assets/images/gold_mohur_shah_alam.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/7/75/India_1835_2_Mohurs.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:India_1835_2_Mohurs.jpg',
        'kind': 'image',
        'title': 'East India Company Gold Two Mohurs coin (1835)',
        'shows': "High-resolution photograph of the obverse and reverse of an East India Company gold Two Mohurs coin struck in 1835, showing the bust of King William IV on the obverse and the East India Company lion passant guardant standing before a palm tree with the denomination 'TWO MOHURS' and 'Do Ashrafi' on the reverse against a neutral background (Smithsonian National Numismatic Collection)",
        'license': 'public-domain',
        'credit': 'National Numismatic Collection, National Museum of American History / Public domain'
    },
    {
        'id': 'r132',
        'name': 'clive_before_commons_inquiry_1773',
        'file': 'assets/images/clive_before_commons_inquiry_1773.jpg',
        'url': 'https://archive.org/download/lordclivesspeech00cliviala/page/n8_w1600.jpg',
        'source': 'https://archive.org/details/lordclivesspeech00cliviala',
        'kind': 'image',
        'title': "Lord Clive's Speech in the House of Commons on the Inquiry into the East India Company (1772)",
        'shows': "Opening printed page of Lord Clive's speech in the House of Commons in 1772 on the parliamentary motion for an inquiry into the East India Company and British affairs in Bengal, featuring an ornate woodcut headpiece, formal title, and Clive's speech opening defending his conduct in Bengal",
        'license': 'public-domain',
        'credit': 'University of California Libraries / Internet Archive / Public domain'
    },
    {
        'id': 'r135',
        'name': 'bengal_weavers_flogged_company_gomasta',
        'file': 'assets/images/bengal_weavers_flogged_company_gomasta.jpg',
        'url': 'https://iiif.wellcomecollection.org/image/V0045532/full/full/0/default.jpg',
        'source': 'https://wellcomecollection.org/works/yq9uvr7f',
        'kind': 'image',
        'title': 'An Indian weaver at his loom weaving cloth (Company School watercolor)',
        'shows': 'Company School watercolor of an Indian textile weaver seated at his ground pit loom weaving cloth with suspended warp threads, a wooden shuttle, thread spools, earthenware vessel, and hookah, illustrating traditional Bengali textile production',
        'license': 'cc-by',
        'credit': 'Wellcome Collection / CC BY 4.0'
    },
    {
        'id': 'r139',
        'name': 'patna_massacre_1763_print',
        'file': 'assets/images/patna_massacre_1763_print.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/8/80/Patna_seen_from_the_Ganges%2C_Bihar._Coloured_aquatint_by_Thom_Wellcome_V0050469.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Patna_seen_from_the_Ganges,_Bihar._Coloured_aquatint_by_Thom_Wellcome_V0050469.jpg',
        'kind': 'image',
        'title': 'Part of the City of Patna on the River Ganges by Thomas Daniell (1795)',
        'shows': 'Coloured aquatint by Thomas Daniell depicting the waterfront of Patna on the Ganges, showing the historic riverfront ghats, fortified walls, grand riverside buildings with verandas, and native rivercraft moored along the bank',
        'license': 'cc-by',
        'credit': 'Thomas Daniell / Wellcome Collection / CC BY 4.0'
    },
    {
        'id': 'r146',
        'name': 'diwani_farman_1765',
        'file': 'assets/documents/diwani_farman_1765.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/7/7c/The_Treaty_of_Allahabad%2C_August_16%2C_1765.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:The_Treaty_of_Allahabad,_August_16,_1765.jpg',
        'kind': 'document',
        'title': 'The Treaty of Allahabad and Diwani Grant (August 16, 1765)',
        'shows': 'Original treaty document of the Treaty of Allahabad dated August 16, 1765, granting the Diwani of Bengal, Bihar, and Orissa to the British East India Company, with bilingual parallel columns in English and Persian, imperial seal at head, eleven formal articles, and signatures and wax seals of Robert Clive and other British and Indian dignitaries',
        'license': 'public-domain',
        'credit': 'British Library / Wikimedia Commons / Public domain'
    }
]

print("=== STARTING BATCH 3 REPLACEMENTS ===")
for item in batch3_items:
    rid = item['id']
    print(f"\nProcessing {rid}: {item['name']}...")
    remove_existing(item['file'])
    
    args = Args(
        request=item['id'],
        name=item['name'],
        kind=item['kind'],
        url=item['url'],
        source=item['source'],
        title=item['title'],
        shows=item['shows'],
        license=item['license'],
        credit=item['credit']
    )
    
    fetch.cmd_get(args)
    print(f"Successfully fetched {item['name']}")
    
    # Update requests.json status to downloaded
    req_path = PROJ_DIR / "assets" / "requests.json"
    rdata = json.loads(req_path.read_text(encoding='utf-8'))
    for r in rdata['requests']:
        if r['id'] == rid:
            r['status'] = 'downloaded'
            break
    req_path.write_text(json.dumps(rdata, indent=2, ensure_ascii=False), encoding='utf-8')
    print(f"Updated requests.json status for {rid} to downloaded")
    time.sleep(1.5)

print("\n=== BATCH 3 FINISHED ===")
