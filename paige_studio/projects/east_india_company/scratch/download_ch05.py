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
        'request': 'r084',
        'name': 'murshid_quli_khan_portrait',
        'url': get_commons_url("Murshid Quli Jafar Khan.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Murshid_Quli_Jafar_Khan.jpg',
        'title': 'Murshid Quli Khan Nawab of Bengal',
        'shows': 'Murshid Quli Khan, first Nawab of Bengal and founder of Murshidabad, miniature portrait',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r085',
        'name': 'alivardi_khan_portrait',
        'url': get_commons_url("Alivardi Khan in 1748.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Alivardi_Khan_in_1748.jpg',
        'title': 'Nawab Alivardi Khan in 1748',
        'shows': 'Alivardi Khan, Nawab of Bengal from 1740 to 1756, Mughal style miniature painting, 1748',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r086',
        'name': 'murshidabad_palace_hazarduari',
        'url': get_commons_url("Hazarduari Palace at Murshidabad 02.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Hazarduari_Palace_at_Murshidabad_02.jpg',
        'title': 'Hazarduari Palace Murshidabad',
        'shows': 'The Hazarduari Palace (Palace with a Thousand Doors) on the Bhagirathi River in Murshidabad, historic seat of the Nawabs of Bengal',
        'license': 'cc-by-sa',
        'credit': 'Wikimedia Commons'
    },
    {
        'request': 'r087',
        'name': 'jagat_seth_house_murshidabad',
        'url': get_commons_url("Office Premises of Jagat Seth at Mahimapur.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Office_Premises_of_Jagat_Seth_at_Mahimapur.jpg',
        'title': 'Office Premises of Jagat Seth at Mahimapur Murshidabad',
        'shows': 'The historic office premises and mansion of the Jagat Seth banking family at Mahimapur, Murshidabad',
        'license': 'cc-by-sa',
        'credit': 'Wikimedia Commons'
    },
    {
        'request': 'r088',
        'name': 'jagat_seth_bankers_painting',
        'url': get_commons_url("Codice Casanatense Moneychanger of Gujarat.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Codice_Casanatense_Moneychanger_of_Gujarat.jpg',
        'title': 'Indian Moneychanger Shroff Codice Casanatense',
        'shows': 'An Indian shroff (moneychanger and banker) weighing silver coins and calculating with account books, 16th-century miniature painting',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r089',
        'name': 'aurangzeb_portrait_bichitr',
        'url': get_commons_url("Emperor Aurangzeb (reigned 1658-1707) LACMA M.72.88.1.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Emperor_Aurangzeb_(reigned_1658-1707)_LACMA_M.72.88.1.jpg',
        'title': 'Emperor Aurangzeb Mughal Miniature LACMA',
        'shows': 'Mughal Emperor Aurangzeb Alamgir in profile holding a jewel, opaque watercolour and gold miniature painting, LACMA',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r090',
        'name': 'nadir_shah_portrait',
        'url': get_commons_url("Contemporary portrait of Nader Shah. Artist unknown, created in ca. 1740 in Iran.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Contemporary_portrait_of_Nader_Shah._Artist_unknown,_created_in_ca._1740_in_Iran.jpg',
        'title': 'Contemporary portrait of Nadir Shah 1740',
        'shows': 'Nadir Shah, Shah of Persia who invaded India and sacked Mughal Delhi in 1739, contemporary Persian oil portrait, ca. 1740',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r091',
        'name': 'nadir_shah_sack_of_delhi_1739',
        'url': get_commons_url("Painting of a nimbate Nader Shah in the Red Fort as a Mughal emperor. Delhi, ca.1739.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Painting_of_a_nimbate_Nader_Shah_in_the_Red_Fort_as_a_Mughal_emperor._Delhi,_ca.1739.jpg',
        'title': 'Nadir Shah in the Red Fort Delhi 1739',
        'shows': 'Nadir Shah enthroned in the Red Fort at Delhi after defeating Muhammad Shah in 1739, contemporary Mughal painting, Delhi',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r092',
        'name': 'peacock_throne_painting',
        'url': get_commons_url("Shah Jahan on The Peacock Throne.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Shah_Jahan_on_The_Peacock_Throne.jpg',
        'title': 'Shah Jahan on the Peacock Throne by Govardhan',
        'shows': 'Mughal Emperor Shah Jahan seated upon the jewelled Peacock Throne (Takht-i Taus), miniature by imperial painter Govardhan, ca. 1635',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r093',
        'name': 'chandernagore_french_factory',
        'url': get_commons_url("Chandannagar, 1757 RCIN 732007.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Chandannagar,_1757_RCIN_732007.jpg',
        'title': 'Plan and View of Chandernagore 1757',
        'shows': 'Plan and view of the French settlement and Fort d\'Orléans at Chandernagore on the Hooghly River, 1757, Royal Collection Trust',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r094',
        'name': 'chinsurah_dutch_factory',
        'url': get_commons_url("De handelsloge van de VOC in Hougly in Bengalen Rijksmuseum SK-A-4282.jpeg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:De_handelsloge_van_de_VOC_in_Hougly_in_Bengalen_Rijksmuseum_SK-A-4282.jpeg',
        'title': 'VOC Factory at Hougly by Hendrik van Schuylenburgh 1665',
        'shows': 'The Dutch East India Company (VOC) trading lodge and factory at Chinsurah on the Hooghly River in Bengal, oil painting by Hendrik van Schuylenburgh, 1665, Rijksmuseum',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r095',
        'name': 'hooghly_river_ships_daniell',
        'url': get_commons_url("Near Bandell on the River Hoogly - British Library X432 4(8).jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Near_Bandell_on_the_River_Hoogly_-_British_Library_X432_4(8).jpg',
        'title': 'Near Bandell on the River Hoogly by Thomas and William Daniell',
        'shows': 'Riverside shipping and country craft on the Hooghly River near Bandel in Bengal, aquatint by Thomas and William Daniell, Oriental Scenery, British Library',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r096',
        'name': 'bengal_rice_fields_company_school',
        'url': get_commons_url("Daniell Bengal village.JPG", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Daniell_Bengal_village.JPG',
        'title': 'Bengal Village and Cultivation by Thomas Daniell',
        'shows': 'Rural Bengal landscape showing agricultural village, paddy fields and palm groves, aquatint by Thomas Daniell',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r097',
        'name': 'dacca_city_view_1790',
        'url': get_commons_url("Bastion of the Lal Bagh, Dacca (Charles D'Oyly).jpg", 1920),
        'source': "https://commons.wikimedia.org/wiki/File:Bastion_of_the_Lal_Bagh,_Dacca_(Charles_D%27Oyly).jpg",
        'title': 'Bastion of the Lalbagh Fort Dacca by Charles D\'Oyly',
        'shows': 'View of the riverfront and ruined bastions of Lalbagh Fort in Dacca (Dhaka), etching by Sir Charles D\'Oyly from Antiquities of Dacca',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r098',
        'name': 'siraj_ud_daulah_portrait',
        'url': get_commons_url("Siraj ud-Daulah.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Siraj_ud-Daulah.jpg',
        'title': 'Siraj ud-Daulah Nawab of Bengal',
        'shows': 'Nawab Siraj ud-Daulah of Bengal, who captured Calcutta in 1756 and was defeated at Plassey in 1757, 18th-century Murshidabad portrait',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r099',
        'name': 'cossimbazar_english_factory',
        'url': get_commons_url("Rear view of the East India Company's Factory at Cossimbazar.jpg", 1920),
        'source': "https://commons.wikimedia.org/wiki/File:Rear_view_of_the_East_India_Company%27s_Factory_at_Cossimbazar.jpg",
        'title': 'East India Company Factory at Cossimbazar',
        'shows': 'Rear perspective of the fortified East India Company factory at Cossimbazar (Kasimbazar), the silk trading centre near Murshidabad',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r100',
        'name': 'map_bengal_1750s_hooghly_forts',
        'url': get_commons_url("Hooghly River 1749.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Hooghly_River_1749.jpg',
        'kind': 'map',
        'title': 'Map of the Hooghly River 1749',
        'shows': 'Historical map of the Hooghly River in 1749 showing European colonial settlements including Fort William, Chandernagore, and Chinsurah',
        'license': 'public-domain',
        'credit': ''
    }
]

print(f"Downloading {len(items)} items for Chapter 5...\n")
for it in items:
    print(f"[{it['request']}] {it['name']}...")
    args = Args(**it)
    try:
        fetch.cmd_get(args)
    except Exception as e:
        print(f"ERROR downloading {it['request']}: {e}")
    time.sleep(1.0)

print("\nFinished downloading all Chapter 5 items.")
