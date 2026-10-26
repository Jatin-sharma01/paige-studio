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
        'request': 'r068',
        'name': 'thomas_pitt_kneller_portrait',
        'url': get_commons_url("KnellerPortraitofPitt (cropped).jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:KnellerPortraitofPitt_(cropped).jpg',
        'title': 'Thomas Pitt by Sir Godfrey Kneller',
        'shows': 'Thomas "Diamond" Pitt, interloper and later EIC Governor of Madras, portrait by Sir Godfrey Kneller, c. 1710',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r069',
        'name': 'pitt_regent_diamond_louvre',
        'url': get_commons_url("Diamant le Régent (Louvre).jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Diamant_le_R%C3%A9gent_(Louvre).jpg',
        'title': 'The Regent Pitt Diamond Louvre',
        'shows': 'The Regent (Pitt) Diamond, a 140.64-carat brilliant purchased by Thomas Pitt in Madras and sold to the French Crown, on display at the Louvre',
        'license': 'cc-by-sa',
        'credit': 'Musée du Louvre / Wikimedia Commons'
    },
    {
        'request': 'r070',
        'name': 'old_sarum_aerial_photo',
        'url': get_commons_url("Aerial photograph of Old Sarum site, on departure from Old Sarum airfield.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Aerial_photograph_of_Old_Sarum_site,_on_departure_from_Old_Sarum_airfield.jpg',
        'title': 'Old Sarum Wiltshire Aerial View',
        'shows': 'Aerial view of the earthworks of Old Sarum, Wiltshire, the uninhabited rotten borough bought by Thomas Pitt that returned two MPs',
        'license': 'cc-by-sa',
        'credit': 'Wikimedia Commons'
    },
    {
        'request': 'r071',
        'name': 'josiah_child_portrait',
        'url': get_commons_url("Sir Josiah Child, Bt by John Riley.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Sir_Josiah_Child,_Bt_by_John_Riley.jpg',
        'title': 'Sir Josiah Child by John Riley',
        'shows': 'Sir Josiah Child, 1st Baronet, governor of the East India Company and merchant economist, portrait by John Riley, National Portrait Gallery',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r072',
        'name': 'james_ii_portrait',
        'url': get_commons_url("King James II by Sir Godfrey Kneller, Bt.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:King_James_II_by_Sir_Godfrey_Kneller,_Bt.jpg',
        'title': 'King James II by Sir Godfrey Kneller',
        'shows': 'King James II of England, governor and major shareholder of the Royal African Company and patron of the East India Company, portrait by Sir Godfrey Kneller',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r073',
        'name': 'william_iii_portrait',
        'url': get_commons_url("King William III of England (1650-1702) by Kneller.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:King_William_III_of_England_(1650-1702)_by_Kneller.jpg',
        'title': 'King William III by Sir Godfrey Kneller',
        'shows': 'King William III of England (William of Orange), portrait by Sir Godfrey Kneller, National Galleries of Scotland',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r074',
        'name': 'glorious_revolution_william_landing',
        'url': get_commons_url("Jan Wyck (1645-1700) - William III Landing at Brixham, Torbay, 5 November 1688 - BHC3095 - Royal Museums Greenwich.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Jan_Wyck_(1645-1700)_-_William_III_Landing_at_Brixham,_Torbay,_5_November_1688_-_BHC3095_-_Royal_Museums_Greenwich.jpg',
        'title': 'William III Landing at Torbay 1688 by Jan Wyck',
        'shows': 'William of Orange landing at Brixham in Torbay on 5 November 1688 during the Glorious Revolution, oil painting by Jan Wyck, Royal Museums Greenwich',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r075',
        'name': 'exchange_alley_london_print',
        'url': get_commons_url("Edward Matthew Ward (1816-1879) - The South Sea Bubble, a Scene in 'Change Alley in 1720 - N00432 - National Gallery.jpg", 1920),
        'source': "https://commons.wikimedia.org/wiki/File:Edward_Matthew_Ward_(1816-1879)_-_The_South_Sea_Bubble,_a_Scene_in_'Change_Alley_in_1720_-_N00432_-_National_Gallery.jpg",
        'title': 'Exchange Alley London 1720 by Edward Matthew Ward',
        'shows': 'Stockjobbers, investors and brokers trading shares in Change Alley outside Garraway\'s coffee house, London, painting by Edward Matthew Ward, Tate',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r076',
        'name': 'royal_exchange_london_1700',
        'url': get_commons_url("Gezicht op de Royal Exchange, te Londen The Royal Exchange La Bourse Royale à Londres (titel op object), RP-P-2018-2030.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Gezicht_op_de_Royal_Exchange,_te_Londen_The_Royal_Exchange_La_Bourse_Royale_%C3%A0_Londres_(titel_op_object),_RP-P-2018-2030.jpg',
        'title': 'The Royal Exchange London 18th century',
        'shows': 'The Royal Exchange in Cornhill, London, line engraving showing the central courtyard and merchants of the world, Rijksmuseum',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r077',
        'name': 'duke_of_leeds_osborne_portrait',
        'url': get_commons_url("Thomas Osborne, 1st Duke of Leeds by Sir Peter Lely.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Thomas_Osborne,_1st_Duke_of_Leeds_by_Sir_Peter_Lely.jpg',
        'title': 'Thomas Osborne 1st Duke of Leeds by Sir Peter Lely',
        'shows': 'Thomas Osborne, 1st Duke of Leeds (Earl of Danby), Lord President of the Council impeached in 1695 for accepting bribes from the East India Company, portrait by Sir Peter Lely',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r078',
        'name': 'godolphin_kneller_portrait',
        'url': get_commons_url("Sidney Godolphin, 1st Earl of Godolphin by Sir Godfrey Kneller, Bt.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Sidney_Godolphin,_1st_Earl_of_Godolphin_by_Sir_Godfrey_Kneller,_Bt.jpg',
        'title': 'Sidney Godolphin 1st Earl of Godolphin by Sir Godfrey Kneller',
        'shows': 'Sidney Godolphin, 1st Earl of Godolphin, Lord High Treasurer who arbitrated the union of the rival East India Companies in 1708, portrait by Sir Godfrey Kneller',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r079',
        'name': 'new_company_east_india_1698_act',
        'url': 'https://archive.org/download/dli.ministry.01275/page/n145_w1600.jpg',
        'source': 'https://archive.org/details/dli.ministry.01275',
        'kind': 'document',
        'title': 'Charter of the English Company Trading to the East Indies 5 September 1698',
        'shows': 'The Charter of the English Company Trading to the East Indies, 5 September 1698, creating the rival New Company, from John Shaw\'s Charters Relating to the East India Company',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r080',
        'name': 'east_india_house_1700s_engraving',
        'url': get_commons_url("The Old East India House in Leadenhall Street 1648 to 1726.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:The_Old_East_India_House_in_Leadenhall_Street_1648_to_1726.jpg',
        'title': 'The Old East India House in Leadenhall Street 1648 to 1726',
        'shows': 'The timber-framed Elizabethan East India House on Leadenhall Street as it stood from 1648 until 1726, engraving after an early Dutch painting',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r081',
        'name': 'interloper_ship_pirate_painting',
        'url': get_commons_url("Willem van de Velde de Jonge - Een actie van een Engels schip en schepen van de Barbarijse zeerovers.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Willem_van_de_Velde_de_Jonge_-_Een_actie_van_een_Engels_schip_en_schepen_van_de_Barbarijse_zeerovers.jpg',
        'title': 'An English Armed Merchant Ship in Action by Willem van de Velde the Younger',
        'shows': 'An armed English merchant ship in combat with privateer vessels in the late 17th century, oil painting by Willem van de Velde the Younger, Rijksmuseum',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r082',
        'name': 'bank_of_england_1700s_threadneedle',
        'url': get_commons_url("Paul Fourdrinier - The Elevation of the Design for the Bank of England by Theodore Jacobsen Esqr - B1978.43.918 - Yale Center for British Art.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Paul_Fourdrinier_-_The_Elevation_of_the_Design_for_the_Bank_of_England_by_Theodore_Jacobsen_Esqr_-_B1978.43.918_-_Yale_Center_for_British_Art.jpg',
        'title': 'Elevation of the Bank of England by Paul Fourdrinier',
        'shows': 'Architectural elevation of the Bank of England on Threadneedle Street, engraving by Paul Fourdrinier, Yale Center for British Art',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r083',
        'name': 'united_company_loan_treasury_1708',
        'url': 'https://archive.org/download/dli.ministry.01275/page/n239_w1600.jpg',
        'source': 'https://archive.org/details/dli.ministry.01275',
        'kind': 'document',
        'title': 'The Earl of Godolphin Award 29 September 1708',
        'shows': 'The Earl of Godolphin\'s Award as to Differences between the Two Companies, 29 September 1708, completing the union of the East India Companies, from John Shaw\'s Charters',
        'license': 'public-domain',
        'credit': ''
    }
]

print(f"Downloading {len(items)} items for Chapter 4...\n")
for it in items:
    print(f"[{it['request']}] {it['name']}...")
    args = Args(**it)
    try:
        fetch.cmd_get(args)
    except Exception as e:
        print(f"ERROR downloading {it['request']}: {e}")
    time.sleep(1.0)

print("\nFinished downloading all Chapter 4 items.")
