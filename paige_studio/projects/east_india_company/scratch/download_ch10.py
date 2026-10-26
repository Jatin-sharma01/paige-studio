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
        'request': 'r166',
        'name': 'lord_north_portrait_dance',
        'url': get_commons_url("Frederick North, 2nd Earl of Guilford by Nathaniel Dance, (later Sir Nathaniel Dance-Holland, Bt).jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Frederick_North,_2nd_Earl_of_Guilford_by_Nathaniel_Dance,_(later_Sir_Nathaniel_Dance-Holland,_Bt).jpg',
        'kind': 'image',
        'title': 'Frederick North, Lord North by Nathaniel Dance',
        'shows': 'Three-quarter portrait of British Prime Minister Frederick, Lord North in brown coat and gold embroidery, National Portrait Gallery',
        'license': 'public-domain',
        'credit': 'Nathaniel Dance / National Portrait Gallery, London'
    },
    {
        'request': 'r167',
        'name': 'burgoyne_portrait_reynolds',
        'url': get_commons_url("General John Burgoyne - Reynolds c. 1766.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:General_John_Burgoyne_-_Reynolds_c._1766.jpg',
        'kind': 'image',
        'title': 'General John Burgoyne by Sir Joshua Reynolds',
        'shows': 'Portrait of General John Burgoyne in scarlet uniform against smoke and battlefield background, Frick Collection',
        'license': 'public-domain',
        'credit': 'Sir Joshua Reynolds / Frick Collection'
    },
    {
        'request': 'r168',
        'name': 'alexander_fordyce_banker',
        'url': get_commons_url("A Macaroni Dressing Room MET DP879281.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:A_Macaroni_Dressing_Room_MET_DP879281.jpg',
        'kind': 'image',
        'title': 'A Macaroni Dressing Room (1772 satire)',
        'shows': '1772 satirical print mocking the extravagant macaroni lifestyle and financial speculators whose failures precipitated the 1772 credit crisis',
        'license': 'public-domain',
        'credit': 'Metropolitan Museum of Art'
    },
    {
        'request': 'r169',
        'name': 'ayr_bank_banknote_1770',
        'url': "https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Bank_Notes_%28Scotland%29_Act_1765_%28repealed_5.11.1993%29_%28APGB_Geo3-5-49%29.pdf/page1-1920px-Bank_Notes_%28Scotland%29_Act_1765_%28repealed_5.11.1993%29_%28APGB_Geo3-5-49%29.pdf.jpg",
        'source': 'https://commons.wikimedia.org/wiki/File:Bank_Notes_(Scotland)_Act_1765_(repealed_5.11.1993)_(APGB_Geo3-5-49).pdf',
        'kind': 'document',
        'title': 'Bank Notes (Scotland) Act regulating 18th century Scottish banking',
        'shows': 'Title page of the parliamentary statute regulating note issuance by private Scottish banks during the pre-1772 expansion',
        'license': 'public-domain',
        'credit': 'UK National Archives'
    },
    {
        'request': 'r170',
        'name': 'bank_of_england_1770s_view',
        'url': get_commons_url("Thomas Malton, the elder - Principal Front of the Bank of England - B1977.14.15245 - Yale Center for British Art.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Thomas_Malton,_the_elder_-_Principal_Front_of_the_Bank_of_England_-_B1977.14.15245_-_Yale_Center_for_British_Art.jpg',
        'kind': 'image',
        'title': 'Principal Front of the Bank of England by Thomas Malton',
        'shows': 'View of the neoclassical entrance facade of the Bank of England on Threadneedle Street, London, by Thomas Malton the elder',
        'license': 'public-domain',
        'credit': 'Thomas Malton / Yale Center for British Art'
    },
    {
        'request': 'r171',
        'name': 'credit_crisis_1772_london_caricature',
        'url': get_commons_url("The Macaroni Print Shop MET DP808262.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:The_Macaroni_Print_Shop_MET_DP808262.jpg',
        'kind': 'image',
        'title': 'The Macaroni Print Shop, London, 1772',
        'shows': 'Satirical print of London crowds gathered outside Matthew Darly\'s shop window gazing at caricatures of stockjobbers and macaronis during the 1772 panic',
        'license': 'public-domain',
        'credit': 'Metropolitan Museum of Art'
    },
    {
        'request': 'r172',
        'name': 'east_india_house_1770s_directors',
        'url': get_commons_url("Microcosm of London Plate 045 - Interior East India House.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Microcosm_of_London_Plate_045_-_Interior_East_India_House.jpg',
        'kind': 'image',
        'title': 'Directors and Court of Proprietors at East India House',
        'shows': 'Interior hall of East India House in Leadenhall Street with East India Company directors and stockholders in assembly',
        'license': 'public-domain',
        'credit': 'Thomas Rowlandson & Augustus Pugin'
    },
    {
        'request': 'r173',
        'name': 'leadenhall_street_warehouses_tea',
        'url': get_commons_url("Cutler Street Warehouses (former), London 01.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Cutler_Street_Warehouses_(former),_London_01.jpg',
        'kind': 'image',
        'title': 'Cutler Street East India Company tea warehouses',
        'shows': 'Brick architecture of the historic East India Company Cutler Street warehouses built to store millions of pounds of imported tea',
        'license': 'cc-by-sa',
        'credit': 'Wikimedia Commons'
    },
    {
        'request': 'r174',
        'name': 'tea_chests_company_london_auction',
        'url': get_commons_url("Microcosm of London Plate 045 - India House, the Sale Room.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Microcosm_of_London_Plate_045_-_India_House,_the_Sale_Room.jpg',
        'kind': 'image',
        'title': 'Tea Sale Room at East India House',
        'shows': 'Coloured aquatint of the bustling quarterly tea auction inside the grand Sale Room at East India House, Rowlandson and Pugin',
        'license': 'public-domain',
        'credit': 'Thomas Rowlandson & Augustus Pugin'
    },
    {
        'request': 'r175',
        'name': 'regulating_act_1773_text',
        'url': "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Indian_Constitutional_Documents_1773-1915.djvu/page1-1920px-Indian_Constitutional_Documents_1773-1915.djvu.jpg",
        'source': 'https://commons.wikimedia.org/wiki/File:Indian_Constitutional_Documents_1773-1915.djvu',
        'kind': 'document',
        'title': 'The East India Company Act 1773 (The Regulating Act)',
        'shows': 'Opening title and statutory enactment of the Regulating Act of 1773 establishing parliamentary control over Company governance in India',
        'license': 'public-domain',
        'credit': 'Indian Constitutional Documents / Panchanandas Mukherji'
    },
    {
        'request': 'r176',
        'name': 'tea_act_1773_text',
        'url': "https://archive.org/download/abp2054.0001.001.umich.edu/page/n7_w1600.jpg",
        'source': 'https://archive.org/details/abp2054.0001.001.umich.edu',
        'kind': 'document',
        'title': 'Tea Leaves: The Tea Act and Documents of 1773',
        'shows': 'Title page and documentary frontispiece of Tea Leaves collecting the 1773 letters, warrants, and statutory provisions for Company tea shipments',
        'license': 'public-domain',
        'credit': 'Internet Archive / University of Michigan'
    },
    {
        'request': 'r177',
        'name': 'hyder_ali_portrait',
        'url': get_commons_url("Hyder Ali (BM 1990,0707,0.15).jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Hyder_Ali_(BM_1990,0707,0.15).jpg',
        'kind': 'image',
        'title': 'Portrait of Hyder Ali, Nawab of Mysore',
        'shows': 'Full-length miniature portrait of Hyder Ali of Mysore holding a sword in royal court attire, British Museum',
        'license': 'public-domain',
        'credit': 'British Museum'
    },
    {
        'request': 'r178',
        'name': 'first_mysore_war_painting',
        'url': get_commons_url("The Battle of Pollilur - early 19th-century.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:The_Battle_of_Pollilur_-_early_19th-century.jpg',
        'kind': 'image',
        'title': 'Mysore Army in battle against Company forces',
        'shows': 'Panoramic mural painting of the disciplined Mysore infantry, cavalry and rocket artillery engaging East India Company lines',
        'license': 'public-domain',
        'credit': 'Daria Daulat Bagh, Srirangapatna'
    },
    {
        'request': 'r179',
        'name': 'bostonians_paying_excise_man_1774',
        'url': get_commons_url("The Bostonians Paying the Excise-Man, or Tarring & Feathering MET DP827933.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:The_Bostonians_Paying_the_Excise-Man,_or_Tarring_%26_Feathering_MET_DP827933.jpg',
        'kind': 'image',
        'title': 'The Bostonians Paying the Excise-Man (1774)',
        'shows': 'Famous mezzotint of American Sons of Liberty pouring boiling tea down the throat of tarred-and-feathered Commissioner John Malcolm under the Liberty Tree',
        'license': 'public-domain',
        'credit': 'Philip Dawe / Metropolitan Museum of Art'
    },
    {
        'request': 'r180',
        'name': 'boston_tea_party_currier_1846',
        'url': get_commons_url("The destruction of tea at Boston Harbor LCCN2003664100.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:The_destruction_of_tea_at_Boston_Harbor_LCCN2003664100.jpg',
        'kind': 'image',
        'title': 'The Destruction of Tea at Boston Harbor (Currier & Ives, 1846)',
        'shows': 'Classic lithograph depicting patriots disguised as Mohawks emptying chests of East India Company tea into Boston Harbor, Library of Congress',
        'license': 'public-domain',
        'credit': 'Currier & Ives / Library of Congress'
    },
    {
        'request': 'r181',
        'name': 'boston_tea_party_sartain_1846',
        'url': get_commons_url("Boston Tea Party Currier colored.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Boston_Tea_Party_Currier_colored.jpg',
        'kind': 'image',
        'title': 'The Boston Tea Party, 16 December 1773 (colored)',
        'shows': 'Hand-coloured historical engraving of colonists on the deck of the tea ship dumping chests into the dark water of Boston Harbor',
        'license': 'public-domain',
        'credit': 'Library of Congress'
    },
    {
        'request': 'r182',
        'name': 'old_south_meeting_house_1770s',
        'url': get_commons_url("Old South Meeting House.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Old_South_Meeting_House.jpg',
        'kind': 'image',
        'title': 'Old South Meeting House, Boston',
        'shows': 'Historic brick church and steeple of Old South Meeting House where thousands gathered on 16 December 1773 before marching to Griffin\'s Wharf',
        'license': 'cc-by-sa',
        'credit': 'Wikimedia Commons'
    },
    {
        'request': 'r183',
        'name': 'boston_harbor_1770s_map',
        'url': get_commons_url("A plan of the town and chart of the harbour of Boston exhibiting a view of the islands... (2674839009).jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:A_plan_of_the_town_and_chart_of_the_harbour_of_Boston_exhibiting_a_view_of_the_islands..._(2674839009).jpg',
        'kind': 'map',
        'title': 'Map and Chart of Boston Harbour and Town, 1770s',
        'shows': 'Coloured map of Boston town, harbour channels, Griffin\'s Wharf and islands engraved during the Revolutionary crisis',
        'license': 'cc-by',
        'credit': 'Library of Congress'
    },
    {
        'request': 'r184',
        'name': 'samuel_adams_copley_portrait',
        'url': get_commons_url("Samuel Adams.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Samuel_Adams.jpg',
        'kind': 'image',
        'title': 'Samuel Adams by John Singleton Copley',
        'shows': 'Full-portrait of Samuel Adams pointing aggressively to the Massachusetts Charter, painted by John Singleton Copley, Museum of Fine Arts, Boston',
        'license': 'public-domain',
        'credit': 'John Singleton Copley / Museum of Fine Arts, Boston'
    },
    {
        'request': 'r185',
        'name': 'dartmouth_ship_tea_boston_painting',
        'url': get_commons_url("Tea Party mural decoration, State House, Boston, by Robert Reid, State House - DPLA - 81d5052475e195ac6be71c12c74c4f30.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Tea_Party_mural_decoration,_State_House,_Boston,_by_Robert_Reid,_State_House_-_DPLA_-_81d5052475e195ac6be71c12c74c4f30.jpg',
        'kind': 'image',
        'title': 'The Boston Tea Party Mural by Robert Reid',
        'shows': 'Grand mural in the Massachusetts State House depicting patriots on the deck and rigging of the Dartmouth throwing tea overboard into Boston Harbor',
        'license': 'public-domain',
        'credit': 'Robert Reid / Massachusetts State House'
    },
    {
        'request': 'r186',
        'name': 'tea_chest_east_india_company_1773',
        'url': get_commons_url("Chest of Jared Joy, member of the original Boston tea party LCCN2016887608.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Chest_of_Jared_Joy,_member_of_the_original_Boston_tea_party_LCCN2016887608.jpg',
        'kind': 'image',
        'title': 'Historic Boston Tea Party Tea Chest',
        'shows': 'High-resolution museum photograph of an authentic preserved wooden tea chest retrieved from Boston Harbor after 16 December 1773, Library of Congress',
        'license': 'public-domain',
        'credit': 'Library of Congress'
    },
    {
        'request': 'r187',
        'name': 'colonial_boycott_tea_broadside_1773',
        'url': get_commons_url("Broadside of Revolutionary War period- Tea Destroyed by Indians LCCN2005696229.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Broadside_of_Revolutionary_War_period-_Tea_Destroyed_by_Indians_LCCN2005696229.jpg',
        'kind': 'document',
        'title': 'Boston Broadside: Tea Destroyed by Indians (1773)',
        'shows': 'Rare printed colonial broadside announcing the destruction of the East India Company tea cargoes at Boston Harbor, Library of Congress',
        'license': 'public-domain',
        'credit': 'Library of Congress'
    }
]

print(f"Total Chapter 10 items to download: {len(items)}")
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
    time.sleep(1.2)

print("\nFinished Chapter 10 downloads.")
