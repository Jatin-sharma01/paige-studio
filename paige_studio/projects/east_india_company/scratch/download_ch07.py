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
        'request': 'r117',
        'name': 'plassey_battle_painting',
        'url': get_commons_url("Plassey, 1757.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Plassey,_1757.jpg',
        'kind': 'image',
        'title': 'The Battle of Plassey 1757',
        'shows': 'Grand plate of the Battle of Plassey, 23 June 1757, from Robert Orme\'s History of the Military Transactions',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r118',
        'name': 'plassey_battle_plan_orme',
        'url': get_commons_url("Battle of Plassey, 1757.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Battle_of_Plassey,_1757.jpg',
        'kind': 'map',
        'title': 'Plan of the Battle of Plassey 1757',
        'shows': 'Tactical plan of the Battle of Plassey showing British forces and the Nawab\'s divisions under Mir Jafar and Rai Durlabh',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r119',
        'name': 'plassey_memorial_photo',
        'url': get_commons_url("Plassey Monument.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Plassey_Monument.jpg',
        'kind': 'image',
        'title': 'Plassey Battlefield Monument',
        'shows': 'The Battle of Plassey memorial monument at Palashi, Nadia district, West Bengal',
        'license': 'cc-by-sa',
        'credit': 'Wikimedia Commons contributor'
    },
    {
        'request': 'r120',
        'name': 'clive_at_plassey_painting',
        'url': get_commons_url("Clive in the Mango Tope on the eve of Plassey (29574992181).jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Clive_in_the_Mango_Tope_on_the_eve_of_Plassey_(29574992181).jpg',
        'kind': 'image',
        'title': 'Clive in the Mango Tope on the Eve of Plassey',
        'shows': 'Robert Clive resting in the mango grove (Lakshmibag) at Plassey on the eve of the battle',
        'license': 'cc-by',
        'credit': 'Flickr / Wikimedia Commons'
    },
    {
        'request': 'r121',
        'name': 'clive_council_of_war_plassey',
        'url': get_commons_url("Clive Examining the Enemy's Lines - Battle of Plassey.jpg", size=None),
        'source': "https://commons.wikimedia.org/wiki/File:Clive_Examining_the_Enemy's_Lines_-_Battle_of_Plassey.jpg",
        'kind': 'image',
        'title': 'Clive Examining the Enemy Lines before Plassey',
        'shows': 'Robert Clive and his officers examining the enemy lines before the Battle of Plassey',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r122',
        'name': 'mir_madan_or_nawab_cavalry',
        'url': get_commons_url("Arrival of the Nawab before Clive's position at Plassey.png", 1920),
        'source': "https://commons.wikimedia.org/wiki/File:Arrival_of_the_Nawab_before_Clive's_position_at_Plassey.png",
        'kind': 'image',
        'title': 'Arrival of the Nawab\'s Cavalry and Army at Plassey',
        'shows': 'Historical illustration showing the arrival of Nawab Siraj ud-Daulah\'s cavalry and infantry before Clive\'s position at Plassey',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r123',
        'name': 'mir_jafar_installed_nawab_painting',
        'url': get_commons_url("Lord Clive meeting with Mir Jafar after the Battle of Plassey.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Lord_Clive_meeting_with_Mir_Jafar_after_the_Battle_of_Plassey.jpg',
        'kind': 'image',
        'title': 'Lord Clive Meeting with Mir Jafar after the Battle of Plassey',
        'shows': 'Oil painting by Francis Hayman depicting Robert Clive meeting Mir Jafar to confirm him as Nawab of Bengal following the victory at Plassey',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r124',
        'name': 'siraj_ud_daulah_flight_capture',
        'url': get_commons_url("The tomb of Seraj-ud-daullah.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:The_tomb_of_Seraj-ud-daullah.jpg',
        'kind': 'image',
        'title': 'The Tomb of Siraj ud-Daulah at Khushbagh',
        'shows': 'The tomb of Nawab Siraj ud-Daulah at Khushbagh near Murshidabad, where he was interred following his capture and execution in July 1757',
        'license': 'cc-by-sa',
        'credit': 'Wikimedia Commons contributor'
    },
    {
        'request': 'r125',
        'name': 'murshidabad_treasury_jewels_mughal',
        'url': get_commons_url("WLA vanda Turban jewels.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:WLA_vanda_Turban_jewels.jpg',
        'kind': 'image',
        'title': 'Mughal Turban Jewels (Sarpech)',
        'shows': 'Mughal emerald and diamond turban jewels (sarpech) from the Victoria and Albert Museum, representative of eighteenth-century Bengal treasury wealth',
        'license': 'cc-by-sa',
        'credit': 'Victoria and Albert Museum / Wikimedia Commons'
    },
    {
        'request': 'r126',
        'name': 'silver_rupee_murshidabad_mint',
        'url': get_commons_url("Silver Rupee coins of the Bengal Presidency, struck in the name of Mughal emperor Shah Alam II, photographed by Yogabrata Chakraborty.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Silver_Rupee_coins_of_the_Bengal_Presidency,_struck_in_the_name_of_Mughal_emperor_Shah_Alam_II,_photographed_by_Yogabrata_Chakraborty.jpg',
        'kind': 'image',
        'title': 'Silver Rupee Coins of the Bengal Presidency (Murshidabad Mint)',
        'shows': 'Silver rupee coins struck by the East India Company at Murshidabad mint in the name of Mughal Emperor Shah Alam II',
        'license': 'cc-by-sa',
        'credit': 'Yogabrata Chakraborty / Wikimedia Commons'
    },
    {
        'request': 'r127',
        'name': 'gold_mohur_shah_alam',
        'url': get_commons_url("Coins issued by East India Company during reign of Shah Alam II, Indian Museum, Kolkata.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Coins_issued_by_East_India_Company_during_reign_of_Shah_Alam_II,_Indian_Museum,_Kolkata.jpg',
        'kind': 'image',
        'title': 'Gold and Silver Coins Issued by EIC during Reign of Shah Alam II',
        'shows': 'Gold mohurs and silver coins issued by the East India Company during the reign of Shah Alam II, Indian Museum, Kolkata',
        'license': 'cc-by-sa',
        'credit': 'Indian Museum Kolkata / Wikimedia Commons'
    },
    {
        'request': 'r128',
        'name': 'boats_laden_hooghly_silver_daniell',
        'url': get_commons_url("Thomas Daniell - Pinnace sailing down the Ganges past Monghyr Fort - Google Art Project.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Thomas_Daniell_-_Pinnace_sailing_down_the_Ganges_past_Monghyr_Fort_-_Google_Art_Project.jpg',
        'kind': 'image',
        'title': 'Pinnace and Boats Sailing down the River by Thomas Daniell',
        'shows': 'Oil painting by Thomas Daniell showing a pinnace and river boats navigating the Bengal waterways, Yale Center for British Art',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r129',
        'name': 'calcutta_boom_nabob_house',
        'url': get_commons_url("Zoffany-Impey-family-Calcutta.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Zoffany-Impey-family-Calcutta.jpg',
        'kind': 'image',
        'title': 'The Impey Family in Calcutta by Johann Zoffany',
        'shows': 'Group portrait of Sir Elijah and Lady Impey in their Calcutta household with Indian musicians and servants, painted by Johann Zoffany in 1783',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r130',
        'name': 'nabob_caricature_english',
        'url': get_commons_url("Nabobs.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Nabobs.jpg',
        'kind': 'image',
        'title': 'Caricatures of Nabobs (1811)',
        'shows': 'Hand-colored etching published in 1811 satirizing the return of wealthy East India Company nabobs to Britain, Library of Congress',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r131',
        'name': 'clive_walcot_hall_or_powis',
        'url': get_commons_url("Powis Castle 2016 012.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Powis_Castle_2016_012.jpg',
        'kind': 'image',
        'title': 'Powis Castle, Wales',
        'shows': 'Exterior view of Powis Castle in Wales, repository of the Clive Museum and Indian treasures amassed by Robert Clive and his family',
        'license': 'cc-by-sa',
        'credit': 'Wikimedia Commons contributor'
    },
    {
        'request': 'r132',
        'name': 'clive_before_commons_inquiry_1773',
        'url': 'https://archive.org/download/lordclivesspeech00cliviala/page/n7_w1600.jpg',
        'source': 'https://archive.org/details/lordclivesspeech00cliviala',
        'kind': 'image',
        'title': 'Lord Clive\'s Speech in the House of Commons (1772)',
        'shows': 'Printed page from Lord Clive\'s 1772 Speech in the House of Commons defending his conduct in Bengal during the parliamentary inquiry',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r133',
        'name': 'clive_jagir_grant_1759_document',
        'url': get_commons_url("Alamgir ii firman national museum delhi 1.jpg", size=None),
        'source': 'https://commons.wikimedia.org/wiki/File:Alamgir_ii_firman_national_museum_delhi_1.jpg',
        'kind': 'document',
        'title': 'Imperial Farman of Emperor Alamgir II',
        'shows': 'Imperial Mughal farman issued during the reign of Alamgir II, National Museum New Delhi, representative of 1750s imperial jagir grants',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r134',
        'name': 'company_servants_private_trade_print',
        'url': get_commons_url("Portrait of East India Company official.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Portrait_of_East_India_Company_official.jpg',
        'kind': 'image',
        'title': 'Portrait of an East India Company Official',
        'shows': 'Company School gouache painting of an East India Company official in Bengal, late eighteenth century',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r135',
        'name': 'bengal_weavers_flogged_company_gomasta',
        'url': get_commons_url("Indian weavers. Gouache drawing. Wellcome V0045306.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Indian_weavers._Gouache_drawing._Wellcome_V0045306.jpg',
        'kind': 'image',
        'title': 'Indian Weavers at Work',
        'shows': 'Eighteenth-century gouache drawing showing Indian weavers working at pit looms under commercial supervision, Wellcome Collection',
        'license': 'cc-by',
        'credit': 'Wellcome Collection'
    }
]

print(f"Downloading {len(items)} items for Chapter 7...\n")
for it in items:
    print(f"[{it['request']}] {it['name']}...")
    args = Args(**it)
    try:
        fetch.cmd_get(args)
    except Exception as e:
        print(f"ERROR downloading {it['request']}: {e}")
    time.sleep(1.0)

print("\nFinished downloading all Chapter 7 items.")
