import sys
from pathlib import Path
import urllib.parse
import hashlib

sys.stdout.reconfigure(encoding='utf-8')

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

def get_commons_url(clean):
    clean = clean.strip().replace(" ", "_")
    m = hashlib.md5(clean.encode('utf-8')).hexdigest()
    enc = urllib.parse.quote(clean)
    return f"https://upload.wikimedia.org/wikipedia/commons/{m[0]}/{m[0:2]}/{enc}"

items = [
    {
        'request': 'r138',
        'name': 'mir_qasim_army_european_drill',
        'url': get_commons_url("Section of an illustration of Begum Samru and her army, made 1805–26.png"),
        'source': 'https://commons.wikimedia.org/wiki/File:Section_of_an_illustration_of_Begum_Samru_and_her_army,_made_1805%E2%80%9326.png',
        'kind': 'image',
        'title': 'Hindustani infantry in European uniform and drill',
        'shows': 'Indian soldiers equipped and drilled in European style with flintlock muskets and scarlet jackets',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r151',
        'name': 'company_diwan_court_calcutta_1770',
        'url': get_commons_url("Supreme Court of Judicature at Fort William The New Court House and Chandpam Ghaut from the Views of Calcutta.jpg"),
        'source': 'https://commons.wikimedia.org/wiki/File:Supreme_Court_of_Judicature_at_Fort_William_The_New_Court_House_and_Chandpam_Ghaut_from_the_Views_of_Calcutta.jpg',
        'kind': 'image',
        'title': 'The Supreme Court and New Court House, Calcutta',
        'shows': 'Coloured view of the Court House and colonial judicial quarter in Calcutta from Thomas Daniell\'s Views of Calcutta',
        'license': 'public-domain',
        'credit': 'Thomas Daniell'
    }
]

for item in items:
    print(f"\n--- Downloading {item['request']}: {item['name']} ---")
    args = Args(
        request=item['request'],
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

print("Done r138 and r151.")
