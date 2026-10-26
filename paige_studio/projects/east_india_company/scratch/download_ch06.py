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
        'request': 'r101',
        'name': 'calcutta_fort_william_plan_1756',
        'url': get_commons_url("Old Fort William plate33.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Old_Fort_William_plate33.jpg',
        'kind': 'map',
        'title': 'Plan of Fort William in 1756',
        'shows': 'Plan of Fort William in 1756, published in C. R. Wilson\'s Old Fort William in Bengal (1906)',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r102',
        'name': 'calcutta_old_fort_view_1750s',
        'url': get_commons_url("Old Fort William plate9.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Old_Fort_William_plate9.jpg',
        'kind': 'image',
        'title': 'View of Calcutta in 1756',
        'shows': 'View of Calcutta and Old Fort William in 1756 from the Orme Manuscripts',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r103',
        'name': 'siege_of_calcutta_1756_painting',
        'url': get_commons_url("Calcutta, 1756.png", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Calcutta,_1756.png',
        'kind': 'image',
        'title': 'Plan of Calcutta when Attacked and Taken by Siraj ud-Daulah 1756',
        'shows': 'Plan of Calcutta when attacked and taken by Siraj ud-Daulah on 20 June 1756, engraved by J. Cheevers after John Call',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r104',
        'name': 'black_hole_calcutta_engraving',
        'url': get_commons_url("The Black hole' june 20 1756.jpg", 1920),
        'source': "https://commons.wikimedia.org/wiki/File:The_Black_hole'_june_20_1756.jpg",
        'kind': 'image',
        'title': 'The Black Hole June 20 1756',
        'shows': 'Nineteenth-century engraving depicting prisoners in the Black Hole of Calcutta, 20 June 1756',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r105',
        'name': 'black_hole_monument_calcutta',
        'url': get_commons_url("The Old Fort, the Playhouse, Holwell's Monument from Views of Calcutta.jpg", 1920),
        'source': "https://commons.wikimedia.org/wiki/File:The_Old_Fort,_the_Playhouse,_Holwell's_Monument_from_Views_of_Calcutta.jpg",
        'kind': 'image',
        'title': 'The Old Fort, Playhouse, and Holwell Monument',
        'shows': 'Aquatint by Thomas Daniell showing Old Fort William, the Playhouse, and Holwell\'s Black Hole Monument in Calcutta, 1786',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r106',
        'name': 'holwell_portrait',
        'url': get_commons_url("John Zephaniah Holwell, by Johann Joseph Zoffany, about 1765, from the Hood Museum of Art - P.961.244.jpg", 1920),
        'source': "https://commons.wikimedia.org/wiki/File:John_Zephaniah_Holwell,_by_Johann_Joseph_Zoffany,_about_1765,_from_the_Hood_Museum_of_Art_-_P.961.244.jpg",
        'kind': 'image',
        'title': 'John Zephaniah Holwell by Johann Zoffany',
        'shows': 'Portrait of John Zephaniah Holwell by Johann Zoffany, circa 1765, Hood Museum of Art',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r107',
        'name': 'holwell_narrative_title_page',
        'url': 'https://archive.org/download/india.history.resource.347/page/n397_w1600.jpg',
        'source': 'https://archive.org/details/india.history.resource.347',
        'kind': 'document',
        'title': 'Holwell A Genuine Narrative Title Page 1758',
        'shows': 'Title page of John Zephaniah Holwell\'s A Genuine Narrative of the Deplorable Deaths of the English Gentlemen and Others in the Black-Hole (1758)',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r108',
        'name': 'roger_drake_governor_calcutta',
        'url': get_commons_url("William Hoare (1707-1792) - The Drake Family, Fernhill, Berkshire - BATVG , P , 1991.14 - Bath Assembly Rooms.jpg", size=None),
        'source': "https://commons.wikimedia.org/wiki/File:William_Hoare_(1707-1792)_-_The_Drake_Family,_Fernhill,_Berkshire_-_BATVG_,_P_,_1991.14_-_Bath_Assembly_Rooms.jpg",
        'kind': 'image',
        'title': 'The Drake Family, Fernhill, Berkshire by William Hoare',
        'shows': 'The Drake Family, Fernhill, Berkshire by William Hoare, depicting Roger Drake, Governor of Fort William, and his family',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r109',
        'name': 'admiral_watson_portrait',
        'url': get_commons_url("Edward Fisher - Charles Watson Esq , Vice-Admiral of the White - B1977.14.11797 - Yale Center for British Art.jpg", 1920),
        'source': "https://commons.wikimedia.org/wiki/File:Edward_Fisher_-_Charles_Watson_Esq_,_Vice-Admiral_of_the_White_-_B1977.14.11797_-_Yale_Center_for_British_Art.jpg",
        'kind': 'image',
        'title': 'Charles Watson Esq, Vice-Admiral of the White',
        'shows': 'Mezzotint portrait of Vice-Admiral Charles Watson by Edward Fisher after Thomas Hudson, Yale Center for British Art',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r110',
        'name': 'capture_of_chandernagore_1757_serres',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/The_Capture_of_Chandernagore%2C_March_1757_RMG_BHC0378.tiff/1920px-lossy-page1-The_Capture_of_Chandernagore%2C_March_1757_RMG_BHC0378.tiff.jpg',
        'source': 'https://commons.wikimedia.org/wiki/File:The_Capture_of_Chandernagore,_March_1757_RMG_BHC0378.tiff',
        'kind': 'image',
        'title': 'The Capture of Chandernagore, March 1757 by Dominic Serres',
        'shows': 'The Capture of Chandernagore, March 1757, oil painting by Dominic Serres, Royal Museums Greenwich BHC0378',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r111',
        'name': 'clive_young_portrait_1750s',
        'url': get_commons_url("Robert Clive, 1st Baron Clive by Nathaniel Dance, (later Sir Nathaniel Dance-Holland, Bt).jpg", 1920),
        'source': "https://commons.wikimedia.org/wiki/File:Robert_Clive,_1st_Baron_Clive_by_Nathaniel_Dance,_(later_Sir_Nathaniel_Dance-Holland,_Bt).jpg",
        'kind': 'image',
        'title': 'Robert Clive by Nathaniel Dance',
        'shows': 'Portrait of Robert Clive in military uniform by Nathaniel Dance, National Portrait Gallery NPG 39',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r112',
        'name': 'mir_jafar_portrait',
        'url': get_commons_url("Nobleman on a Terrace.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Nobleman_on_a_Terrace.jpg',
        'kind': 'image',
        'title': 'Nobleman on a Terrace (Mir Jafar Khan)',
        'shows': 'Nobleman on a Terrace, opaque watercolor and gold on paper from Murshidabad representing Mir Jafar, Nawab of Bengal, Metropolitan Museum of Art',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r113',
        'name': 'omichund_amir_chand_portrait',
        'url': get_commons_url("The Ghost of Omichund (BM 1868,0808.10033).jpg", 1920),
        'source': "https://commons.wikimedia.org/wiki/File:The_Ghost_of_Omichund_(BM_1868,0808.10033).jpg",
        'kind': 'image',
        'title': 'The Ghost of Omichund (British Museum)',
        'shows': 'The Ghost of Omichund, satirical 1773 engraving depicting Robert Clive confronted by the ghost of the Calcutta merchant Omichund, British Museum',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r114',
        'name': 'treaty_clive_mir_jafar_1757',
        'url': 'https://archive.org/download/bengalin175657se02hilluoft/page/n421_w1600.jpg',
        'source': 'https://archive.org/details/bengalin175657se02hilluoft',
        'kind': 'document',
        'title': 'Treaty between Mir Jafar and the East India Company 1757',
        'shows': 'Printed text of the Treaty between Mir Jafar and the East India Company, June 1757, from S. C. Hill\'s Bengal in 1756-1757 Vol II',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r115',
        'name': 'treaty_of_alinagar_1757',
        'url': 'https://archive.org/download/bengalin175657se02hilluoft/page/n251_w1600.jpg',
        'source': 'https://archive.org/details/bengalin175657se02hilluoft',
        'kind': 'document',
        'title': 'Treaty of Alinagar February 1757',
        'shows': 'Printed text of the Treaty of Alinagar signed by Nawab Siraj ud-Daulah and Robert Clive on 9 February 1757, from S. C. Hill\'s Bengal in 1756-1757 Vol II',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r116',
        'name': 'hooghly_british_ships_calcutta_1757',
        'url': get_commons_url("Fort William, Calcutta, 1735.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Fort_William,_Calcutta,_1735.jpg',
        'kind': 'image',
        'title': 'Fort William, Calcutta, 1735 by George Lambert and Samuel Scott',
        'shows': 'Painting of Fort William, Calcutta with East Indiamen and British warships on the Hooghly by George Lambert and Samuel Scott',
        'license': 'public-domain',
        'credit': ''
    }
]

print(f"Downloading {len(items)} items for Chapter 6...\n")
for it in items:
    print(f"[{it['request']}] {it['name']}...")
    args = Args(**it)
    try:
        fetch.cmd_get(args)
    except Exception as e:
        print(f"ERROR downloading {it['request']}: {e}")
    time.sleep(1.0)

print("\nFinished downloading all Chapter 6 items.")
