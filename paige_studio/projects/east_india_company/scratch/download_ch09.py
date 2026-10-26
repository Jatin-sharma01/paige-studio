import sys
from pathlib import Path
import urllib.parse
import hashlib
import time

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

def get_commons_url(clean, size=1920):
    clean = clean.strip().replace(" ", "_")
    m = hashlib.md5(clean.encode('utf-8')).hexdigest()
    enc = urllib.parse.quote(clean)
    if size:
        return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{m[0]}/{m[0:2]}/{enc}/{size}px-{enc}"
    else:
        return f"https://upload.wikimedia.org/wikipedia/commons/{m[0]}/{m[0:2]}/{enc}"

items = [
    {
        'request': 'r152',
        'name': 'bengal_peasants_plough_company_school',
        'url': get_commons_url("Man ploughing and gardener Wellcome L0042115.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Man_ploughing_and_gardener_Wellcome_L0042115.jpg',
        'kind': 'image',
        'title': 'An Indian peasant ploughing with bullocks',
        'shows': 'Gouache painting of an Indian ryot ploughing arable soil with a wooden plough yoked to two bullocks, Wellcome Collection',
        'license': 'cc-by',
        'credit': 'Wellcome Collection'
    },
    {
        'request': 'r153',
        'name': 'bengal_village_granary_painting',
        'url': get_commons_url("Thomas Daniell - Riverside Village, Bengal, Upper India - B2000.6.176 - Yale Center for British Art.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Thomas_Daniell_-_Riverside_Village,_Bengal,_Upper_India_-_B2000.6.176_-_Yale_Center_for_British_Art.jpg',
        'kind': 'image',
        'title': 'Riverside Village, Bengal by Thomas Daniell',
        'shows': 'Rural village on the bank of a river in Bengal with thatched huts and grain stores beneath banyan trees, by Thomas Daniell',
        'license': 'public-domain',
        'credit': 'Thomas Daniell / Yale Center for British Art'
    },
    {
        'request': 'r154',
        'name': 'richard_becher_or_murshidabad_resident',
        'url': get_commons_url("Mubarak-ud-daula-nawab-of-murshidabad-1770-93-seated-in-durbar-with-sir-john-hadley-doyly-british-resident.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Mubarak-ud-daula-nawab-of-murshidabad-1770-93-seated-in-durbar-with-sir-john-hadley-doyly-british-resident.jpg',
        'kind': 'image',
        'title': 'Durbar at Murshidabad with British Resident',
        'shows': 'Nawab Mubarak-ud-Daula of Murshidabad (1770-1793) seated in durbar with the British Resident and EIC officers, Victoria Memorial',
        'license': 'public-domain',
        'credit': 'Victoria Memorial Kolkata'
    },
    {
        'request': 'r155',
        'name': 'john_cartier_governor_bengal',
        'url': get_commons_url("Thomas Daniell - Calcutta - B2000.6.50 - Yale Center for British Art.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Thomas_Daniell_-_Calcutta_-_B2000.6.50_-_Yale_Center_for_British_Art.jpg',
        'kind': 'image',
        'title': 'View of Calcutta during the Cartier Governorship era',
        'shows': 'View of the settlement of Calcutta and old government quarter on the Hooghly river, drawn by Thomas Daniell',
        'license': 'public-domain',
        'credit': 'Thomas Daniell / Yale Center for British Art'
    },
    {
        'request': 'r156',
        'name': 'warren_hastings_lemuel_abbott',
        'url': get_commons_url("Warren Hastings by Lemuel Francis Abbott.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Warren_Hastings_by_Lemuel_Francis_Abbott.jpg',
        'kind': 'image',
        'title': 'Warren Hastings by Lemuel Francis Abbott',
        'shows': 'Half-length oil portrait of Warren Hastings, Governor-General of Bengal, by Lemuel Francis Abbott, Victoria Memorial',
        'license': 'public-domain',
        'credit': 'Lemuel Francis Abbott / Victoria Memorial'
    },
    {
        'request': 'r157',
        'name': 'hastings_letter_to_directors_1772',
        'url': "https://archive.org/download/administrationof00forr/page/n30_w1600.jpg",
        'source': 'https://archive.org/details/administrationof00forr',
        'kind': 'document',
        'title': 'Warren Hastings report on the 1770 Bengal famine',
        'shows': 'Official printed text of Warren Hastings\' report to the Court of Directors recording the mortality and strict collection of revenue',
        'license': 'public-domain',
        'credit': 'G. W. Forrest, Administration of Warren Hastings (1892) / Internet Archive'
    },
    {
        'request': 'r158',
        'name': 'hunter_annals_rural_bengal_title',
        'url': "https://archive.org/download/annalsofruralben00huntuoft/page/n9_w1600.jpg",
        'source': 'https://archive.org/details/annalsofruralben00huntuoft',
        'kind': 'document',
        'title': 'Title page of W. W. Hunter, Annals of Rural Bengal (1868)',
        'shows': 'Printed title page of William Wilson Hunter\'s landmark historical work The Annals of Rural Bengal published in London, 1868',
        'license': 'public-domain',
        'credit': 'Internet Archive / University of Toronto Library'
    },
    {
        'request': 'r159',
        'name': 'hunter_annals_famine_chapter',
        'url': "https://archive.org/download/annalsofruralben00huntuoft/page/n41_w1600.jpg",
        'source': 'https://archive.org/details/annalsofruralben00huntuoft',
        'kind': 'document',
        'title': 'Hunter Annals of Rural Bengal: Chapter II The Famine of 1769–70',
        'shows': 'Opening page of Chapter II describing the visitation of the great famine of 1769-70 across lower Bengal',
        'license': 'public-domain',
        'credit': 'Internet Archive / University of Toronto Library'
    },
    {
        'request': 'r160',
        'name': 'map_bengal_districts_birbhum_purnea',
        'url': get_commons_url("1776 Rennell - Dury Wall Map of Bihar and Bengal, India - Geographicus - BaharBengal-dury-1776.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:1776_Rennell_-_Dury_Wall_Map_of_Bihar_and_Bengal,_India_-_Geographicus_-_BaharBengal-dury-1776.jpg',
        'kind': 'map',
        'title': 'Map of Bengal and Bihar districts by James Rennell, 1776',
        'shows': 'Large survey map of Bengal and Bihar showing the districts of Birbhum, Purnea, and Murshidabad devastated by the famine, by James Rennell',
        'license': 'public-domain',
        'credit': 'James Rennell / Geographicus Rare Antique Maps'
    },
    {
        'request': 'r161',
        'name': 'bengal_rice_harvest_ripe_paddy',
        'url': get_commons_url("West Bengal (Rural area) paddy field.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:West_Bengal_(Rural_area)_paddy_field.jpg',
        'kind': 'image',
        'title': 'Ripe paddy field in rural Bengal',
        'shows': 'Expansive green and golden rice paddy fields stretching across the Bengal delta alluvial plain',
        'license': 'public-domain',
        'credit': 'Wikimedia Commons'
    },
    {
        'request': 'r162',
        'name': 'bengal_jungle_overgrown_ruins_daniell',
        'url': get_commons_url("Ruins in the city of Gaur, West Bengal. Coloured aquatint by Wellcome V0050463.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Ruins_in_the_city_of_Gaur,_West_Bengal._Coloured_aquatint_by_Wellcome_V0050463.jpg',
        'kind': 'image',
        'title': 'Overgrown ruins in Bengal by Thomas Daniell',
        'shows': 'Coloured aquatint of ancient brick ruins submerged by dense Bengal jungle and tropical vegetation at Gaur, by Thomas Daniell',
        'license': 'public-domain',
        'credit': 'Wellcome Collection / Thomas Daniell'
    },
    {
        'request': 'r163',
        'name': 'calcutta_council_chamber_1770s',
        'url': get_commons_url("Thomas Daniell - Calcutta - B2000.6.51 - Yale Center for British Art.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Thomas_Daniell_-_Calcutta_-_B2000.6.51_-_Yale_Center_for_British_Art.jpg',
        'kind': 'image',
        'title': 'The Council House and Esplanade, Calcutta by Thomas Daniell',
        'shows': 'Coloured view of the Council House and colonial administrative center facing the Esplanade in Calcutta, Thomas Daniell',
        'license': 'public-domain',
        'credit': 'Thomas Daniell / Yale Center for British Art'
    },
    {
        'request': 'r164',
        'name': 'bengal_grain_merchants_baniya_painting',
        'url': get_commons_url("Grain dealers, Hindoos, Sind (NYPL b13409080-1125579).jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Grain_dealers,_Hindoos,_Sind_(NYPL_b13409080-1125579).jpg',
        'kind': 'image',
        'title': 'Indian grain merchants (banias) with grain baskets',
        'shows': 'Historical depiction of Indian grain merchants seated beside open grain baskets, scales and ledger books, NYPL Collection',
        'license': 'public-domain',
        'credit': 'New York Public Library'
    },
    {
        'request': 'r165',
        'name': 'monsoon_clouds_india_painting',
        'url': get_commons_url("William Hodges - Storm on the Ganges, with Mrs. Hastings near the Col-gon Rocks - Google Art Project.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:William_Hodges_-_Storm_on_the_Ganges,_with_Mrs._Hastings_near_the_Col-gon_Rocks_-_Google_Art_Project.jpg',
        'kind': 'image',
        'title': 'Storm on the Ganges by William Hodges',
        'shows': 'Dark monsoon storm clouds and tempest whipping the Ganges river with boats battling choppy waves, oil painting by William Hodges',
        'license': 'public-domain',
        'credit': 'William Hodges / Government House, Kolkata'
    }
]

print(f"Total Chapter 9 items to download: {len(items)}")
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
    try:
        fetch.cmd_get(args)
    except Exception as e:
        print(f"ERROR downloading {item['name']}: {e}")
    time.sleep(1)

print("\nFinished Chapter 9 downloads.")
