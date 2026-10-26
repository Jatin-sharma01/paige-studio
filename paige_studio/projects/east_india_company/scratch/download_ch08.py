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
        'request': 'r136',
        'name': 'mir_qasim_portrait',
        'url': get_commons_url("Nawab Mir Qasim Ali Khan van Bengalen, RP-T-1992-1(R).jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Nawab_Mir_Qasim_Ali_Khan_van_Bengalen,_RP-T-1992-1(R).jpg',
        'kind': 'image',
        'title': 'Portrait of Nawab Mir Qasim Ali Khan of Bengal',
        'shows': 'Standing full-length miniature portrait of Nawab Mir Qasim of Bengal in profile, Rijksmuseum',
        'license': 'public-domain',
        'credit': 'Rijksmuseum Amsterdam'
    },
    {
        'request': 'r137',
        'name': 'munger_fort_photo',
        'url': get_commons_url("Thomas Daniell - Pinnace sailing down the Ganges past Monghyr Fort - Google Art Project.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Thomas_Daniell_-_Pinnace_sailing_down_the_Ganges_past_Monghyr_Fort_-_Google_Art_Project.jpg',
        'kind': 'image',
        'title': 'Monghyr Fort on the Ganges by Thomas Daniell',
        'shows': 'Pinnace sailing down the Ganges past the bastions and ramparts of Monghyr (Munger) Fort, oil painting by Thomas Daniell',
        'license': 'public-domain',
        'credit': 'Thomas Daniell / Victoria Memorial, Kolkata'
    },
    {
        'request': 'r138',
        'name': 'mir_qasim_army_european_drill',
        'url': get_commons_url("Section of an illustration of Begum Samru and her army, made 1805–26.png", 1893),
        'source': 'https://commons.wikimedia.org/wiki/File:Section_of_an_illustration_of_Begum_Samru_and_her_army,_made_1805%E2%80%9326.png',
        'kind': 'image',
        'title': 'Hindustani infantry in European uniform and drill',
        'shows': 'Indian soldiers equipped and drilled in European style with flintlock muskets and scarlet jackets',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r139',
        'name': 'patna_massacre_1763_print',
        'url': get_commons_url("The Diaries of three surgeons of Patna, 1763 (1909) (14596116070).jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:The_Diaries_of_three_surgeons_of_Patna,_1763_(1909)_(14596116070).jpg',
        'kind': 'image',
        'title': 'The Diaries of Three Surgeons of Patna 1763',
        'shows': 'Title page and frontispiece illustration of the historical account of the 1763 Patna massacre and campaign',
        'license': 'public-domain',
        'credit': 'Internet Archive / Library of Congress'
    },
    {
        'request': 'r140',
        'name': 'buxar_battle_painting',
        'url': get_commons_url("The Sepoys at Buxar.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:The_Sepoys_at_Buxar.jpg',
        'kind': 'image',
        'title': 'The Sepoys at the Battle of Buxar 1764',
        'shows': 'Engraving of British and Bengal sepoy infantry in disciplined battle line repelling cavalry charges at the Battle of Buxar, 1764',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r141',
        'name': 'buxar_battle_map_plan',
        'url': get_commons_url("Map of Buxar and its Battle.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Map_of_Buxar_and_its_Battle.jpg',
        'kind': 'image',
        'title': 'Plan of the Battle of Buxar, 23 October 1764',
        'shows': 'Military map illustrating troop dispositions of Hector Munro and the allied forces of Awadh, Mughal Emperor, and Mir Qasim at Buxar',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r142',
        'name': 'hector_munro_portrait',
        'url': get_commons_url("Sir Hector Munro by David Martin.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Sir_Hector_Munro_by_David_Martin.jpg',
        'kind': 'image',
        'title': 'Sir Hector Munro by David Martin',
        'shows': 'Portrait of General Sir Hector Munro of Novar in military uniform, victor at the Battle of Buxar',
        'license': 'public-domain',
        'credit': 'David Martin'
    },
    {
        'request': 'r143',
        'name': 'shuja_ud_daula_portrait_kettle',
        'url': get_commons_url("Tilly Kettle - Shuja-ud-daula, Nawab of Oudh - Google Art Project.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Tilly_Kettle_-_Shuja-ud-daula,_Nawab_of_Oudh_-_Google_Art_Project.jpg',
        'kind': 'image',
        'title': 'Shuja-ud-Daula, Nawab of Awadh by Tilly Kettle',
        'shows': 'Full-length oil portrait of Shuja-ud-Daula in regal dress with bow and quiver, painted at Faizabad by Tilly Kettle',
        'license': 'public-domain',
        'credit': 'Tilly Kettle / Google Art Project'
    },
    {
        'request': 'r144',
        'name': 'shah_alam_ii_with_clive_allahabad',
        'url': get_commons_url("Shah 'Alam conveying the grant of the Diwani to Lord Clive.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Shah_%27Alam_conveying_the_grant_of_the_Diwani_to_Lord_Clive.jpg',
        'kind': 'image',
        'title': 'Shah Alam II granting the Diwani to Lord Clive',
        'shows': 'Mughal Emperor Shah Alam II seated on a canopied throne handing the firman of the Diwani to Robert Clive, August 1765, by Benjamin West',
        'license': 'public-domain',
        'credit': 'Benjamin West / British Library'
    },
    {
        'request': 'r145',
        'name': 'allahabad_fort_photo',
        'url': get_commons_url("The Chalis Satun, or Hall of Forty Pillars, at Allahabad, Ut Wellcome V0050465.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:The_Chalis_Satun,_or_Hall_of_Forty_Pillars,_at_Allahabad,_Ut_Wellcome_V0050465.jpg',
        'kind': 'image',
        'title': 'The Chalis Satun in Allahabad Fort by Thomas Daniell',
        'shows': 'The Hall of Forty Pillars in Allahabad Fort overlooking the Yamuna River, coloured aquatint by Thomas and William Daniell',
        'license': 'cc-by',
        'credit': 'Wellcome Collection / Thomas Daniell'
    },
    {
        'request': 'r146',
        'name': 'diwani_farman_1765',
        'url': get_commons_url("Farman by the Mughal ruler Shah 'Alam II (Asnad.org, 1).jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Farman_by_the_Mughal_ruler_Shah_%27Alam_II_(Asnad.org,_1).jpg',
        'kind': 'document',
        'title': 'Farman of the Mughal Emperor Shah Alam II',
        'shows': 'Imperial Persian farman document bearing the royal seal of Mughal Emperor Shah Alam II granting administrative rights',
        'license': 'public-domain',
        'credit': 'Asnad.org'
    },
    {
        'request': 'r147',
        'name': 'treaty_of_allahabad_1765_text',
        'url': get_commons_url("The Treaty of Allahabad, August 16, 1765.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:The_Treaty_of_Allahabad,_August_16,_1765.jpg',
        'kind': 'document',
        'title': 'The Treaty of Allahabad, August 16, 1765',
        'shows': 'Full printed text of the articles of the Treaty of Allahabad concluded between Robert Clive, Shuja-ud-Daula, and Shah Alam II',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r148',
        'name': 'map_bengal_bihar_orissa_1765',
        'url': get_commons_url("An actual survey, of the provinces of Bengal, Bahar &c. (1794) By Major James Rennell.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:An_actual_survey,_of_the_provinces_of_Bengal,_Bahar_%26c._(1794)_By_Major_James_Rennell.jpg',
        'kind': 'map',
        'title': 'Map of Bengal and Bihar by Major James Rennell',
        'shows': 'Large detailed survey map of the provinces of Bengal and Bahar surveyed under authority of the East India Company by James Rennell',
        'license': 'public-domain',
        'credit': 'James Rennell'
    },
    {
        'request': 'r149',
        'name': 'clive_second_governorship_portrait',
        'url': get_commons_url("Robert Clive, 1st Baron Clive by Nathaniel Dance, (later Sir Nathaniel Dance-Holland, Bt).jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Robert_Clive,_1st_Baron_Clive_by_Nathaniel_Dance,_(later_Sir_Nathaniel_Dance-Holland,_Bt).jpg',
        'kind': 'image',
        'title': 'Robert Clive, 1st Baron Clive by Nathaniel Dance',
        'shows': 'Three-quarter portrait of Robert Clive in red uniform and powdered wig during his second governorship period, National Portrait Gallery',
        'license': 'public-domain',
        'credit': 'Nathaniel Dance / National Portrait Gallery, London'
    },
    {
        'request': 'r150',
        'name': 'revenue_collection_zamindar_company_school',
        'url': get_commons_url("Painting of a soldier from Jalandhar and a Zamindar from a series of twelve paintings, ca.1850.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Painting_of_a_soldier_from_Jalandhar_and_a_Zamindar_from_a_series_of_twelve_paintings,_ca.1850.jpg',
        'kind': 'image',
        'title': 'Company School painting of a Zamindar',
        'shows': 'Traditional Indian landowner (zamindar) depicted in ceremonial robes, Company School album painting',
        'license': 'public-domain',
        'credit': 'Victoria and Albert Museum / British Museum'
    },
    {
        'request': 'r151',
        'name': 'company_diwan_court_calcutta_1770',
        'url': get_commons_url("Supreme Court of Judicature at Fort William The New Court House and Chandpam Ghaut from the Views of Calcutta.jpg", 1884),
        'source': 'https://commons.wikimedia.org/wiki/File:Supreme_Court_of_Judicature_at_Fort_William_The_New_Court_House_and_Chandpam_Ghaut_from_the_Views_of_Calcutta.jpg',
        'kind': 'image',
        'title': 'The Supreme Court and New Court House, Calcutta',
        'shows': 'Coloured view of the Court House and colonial judicial quarter in Calcutta from Thomas Daniell\'s Views of Calcutta',
        'license': 'public-domain',
        'credit': 'Thomas Daniell'
    }
]

print(f"Total Chapter 8 items to download: {len(items)}")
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

print("\nFinished Chapter 8 downloads.")
