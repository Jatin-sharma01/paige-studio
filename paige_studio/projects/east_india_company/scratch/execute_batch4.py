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

batch4_items = [
    {
        'id': 'r152',
        'name': 'bengal_peasants_plough_company_school',
        'file': 'assets/images/bengal_peasants_plough_company_school.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/2/21/Indian_-_Leaf_from_Bound_Collection_of_20_Miniatures_Depicting_Village_Life_-_Walters_35176A.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Indian_-_Leaf_from_Bound_Collection_of_20_Miniatures_Depicting_Village_Life_-_Walters_35176A.jpg',
        'kind': 'image',
        'title': 'Ploughing (Leaf from Collection of Miniatures Depicting Village Life)',
        'shows': "Company School gouache miniature titled 'Ploughing' showing an Indian peasant farmer in a red turban and white dhoti driving a wooden plough harnessed to two bullocks across agricultural soil, with a river and tree-lined bank in the background (Walters Art Museum 35.176A)",
        'license': 'public-domain',
        'credit': 'Walters Art Museum / CC0 / Public domain'
    },
    {
        'id': 'r153',
        'name': 'bengal_village_granary_painting',
        'file': 'assets/images/bengal_village_granary_painting.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/5/5a/Golghar_at_Bankipur%2C_near_Patna%2C_1814-15.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:Golghar_at_Bankipur,_near_Patna,_1814-15.jpg',
        'kind': 'image',
        'title': 'Golghar granary at Bankipur, near Patna (1814-15)',
        'shows': "Company School watercolor of the colossal Golghar beehive granary at Bankipur near Patna, built by the East India Company in 1786 following the 1770 Bengal famine to store reserve grain, showing its curved dome and spiral stairways viewed from across the river Ganges with boats and colonial riverfront buildings",
        'license': 'public-domain',
        'credit': 'British Library Add.Or.4706 / Public domain'
    },
    {
        'id': 'r157',
        'name': 'hastings_letter_to_directors_1772',
        'file': 'assets/images/hastings_letter_to_directors_1772.jpg',
        'url': 'https://archive.org/download/bim_eighteenth-century_extract-of-a-letter-from_bengal-governor-and-cou_1772/page/n2_w1600.jpg',
        'source': 'https://archive.org/details/bim_eighteenth-century_extract-of-a-letter-from_bengal-governor-and-cou_1772',
        'kind': 'image',
        'title': 'Extract of a Letter from the Governor and Council at Fort William to the Court of Directors (3 November 1772)',
        'shows': "Contemporary printed 1772 title and opening page of 'Extract of a Letter from the Governor and Council at Fort William, &c. Copy of the Fortieth Paragraph of the Letter from the Governor and Council in Bengal, for the Department of the Revenues, to the Court of Directors, dated 3d November, 1772' reporting on the Bengal famine and tax collections under Warren Hastings",
        'license': 'public-domain',
        'credit': 'British Museum / Eighteenth Century Collections Online / Public domain'
    },
    {
        'id': 'r158',
        'name': 'hunter_annals_rural_bengal_title',
        'file': 'assets/images/hunter_annals_rural_bengal_title.jpg',
        'url': 'https://archive.org/download/annalsofruralben01hunt/page/n8_w1600.jpg',
        'source': 'https://archive.org/details/annalsofruralben01hunt',
        'kind': 'image',
        'title': 'Title page of The Annals of Rural Bengal by W. W. Hunter (1868)',
        'shows': "Original printed title page of W. W. Hunter's 'The Annals of Rural Bengal' (Second Edition, New York: Leypoldt and Holt, 1868) with publisher device and formal typography",
        'license': 'public-domain',
        'credit': 'University of California Libraries / Internet Archive / Public domain'
    },
    {
        'id': 'r161',
        'name': 'bengal_rice_harvest_ripe_paddy',
        'file': 'assets/images/bengal_rice_harvest_ripe_paddy.jpg',
        'url': 'https://framemark.vam.ac.uk/collections/2011EW6824/full/1875,/0/default.jpg',
        'source': 'https://collections.vam.ac.uk/item/O432795/',
        'kind': 'image',
        'title': 'Treading out the grain (Patna Company School, ca. 1826)',
        'shows': "Patna Company School watercolor on paper titled 'Treading out the grain' showing an Indian cultivator in a yellow dhoti holding a stick, driving three white bullocks around a circular threshing bed of golden harvested rice/paddy stalks (Victoria and Albert Museum IS.48:19-1959)",
        'license': 'public-domain',
        'credit': 'Victoria and Albert Museum, IS.48:19-1959 / Public domain'
    },
    {
        'id': 'r163',
        'name': 'calcutta_council_chamber_1770s',
        'file': 'assets/images/calcutta_council_chamber_1770s.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/7/73/The_Writers%27_Buildings%2C_Calcutta_LACMA_M.2010.158a-b_%282_of_3%29.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:The_Writers%27_Buildings,_Calcutta_LACMA_M.2010.158a-b_(2_of_3).jpg',
        'kind': 'image',
        'title': "The Writers' Buildings, Calcutta (Thomas & William Daniell, 1792)",
        'shows': "Thomas and William Daniell's aquatint 'The Writers' Buildings, Calcutta' showing the neoclassical administrative facade of the East India Company's Writers' Building on Tank Square in Calcutta with the Holwell obelisk monument in front and carriages and pedestrians on the square",
        'license': 'public-domain',
        'credit': 'Los Angeles County Museum of Art / Public domain'
    },
    {
        'id': 'r164',
        'name': 'bengal_grain_merchants_baniya_painting',
        'file': 'assets/images/bengal_grain_merchants_baniya_painting.jpg',
        'url': 'https://iiif.wellcomecollection.org/image/V0045314/full/1600,/0/default.jpg',
        'source': 'https://wellcomecollection.org/works/kn72xtbk',
        'kind': 'image',
        'title': 'Market or Bazar Man selling Rice (Bengal Company School, ca. 1800)',
        'shows': "Bengal Company School gouache titled 'Market or Bazar Man selling Rice' inscribed 'Bengal', showing a bania / grain merchant seated on a wooden stall platform under a canopy, surrounded by baskets filled with rice and grain, pouring rice into a cloth held by a customer",
        'license': 'public-domain',
        'credit': 'Wellcome Collection, V0045314 / Public Domain Mark'
    }
]

print("=== STARTING BATCH 4 REPLACEMENTS ===")
for item in batch4_items:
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

# Update r155 in requests.json
req_path = PROJ_DIR / "assets" / "requests.json"
rdata = json.loads(req_path.read_text(encoding='utf-8'))
for r in rdata['requests']:
    if r['id'] == 'r155':
        r['status'] = 'open'
        r['note'] = "Checked National Portrait Gallery (NPG), British Library, British Museum, Art UK, and Wikimedia Commons; no verified or surviving portrait exists of John Cartier, Governor of Bengal 1769-1772. Per instruction, leaving open without substitute."
        print("Updated r155 note documenting absence of John Cartier portrait.")
        break
req_path.write_text(json.dumps(rdata, indent=2, ensure_ascii=False), encoding='utf-8')

print("\n=== BATCH 4 FINISHED ===")
