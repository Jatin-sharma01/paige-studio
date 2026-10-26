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
        'request': 'r188',
        'name': 'hastings_reynolds_portrait_1766',
        'url': get_commons_url("Warren Hastings by Sir Joshua Reynolds.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Warren_Hastings_by_Sir_Joshua_Reynolds.jpg',
        'kind': 'image',
        'title': 'Warren Hastings by Sir Joshua Reynolds (1766-1768)',
        'shows': 'Early three-quarter portrait of Warren Hastings seated at a desk in a dark red velvet suit, painted by Sir Joshua Reynolds',
        'license': 'public-domain',
        'credit': 'Sir Joshua Reynolds'
    },
    {
        'request': 'r189',
        'name': 'hastings_governor_general_calcutta_painting',
        'url': get_commons_url("Warren Hastings by Tilly Kettle.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Warren_Hastings_by_Tilly_Kettle.jpg',
        'kind': 'image',
        'title': 'Warren Hastings in Calcutta by Tilly Kettle',
        'shows': 'Full-length portrait of Warren Hastings as Governor of Bengal, painted in Calcutta by Tilly Kettle, National Portrait Gallery',
        'license': 'public-domain',
        'credit': 'Tilly Kettle / National Portrait Gallery, London'
    },
    {
        'request': 'r190',
        'name': 'philip_francis_portrait',
        'url': get_commons_url("James Lonsdale (1777-1839) - Sir Philip Francis - NPG 334 - National Portrait Gallery.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:James_Lonsdale_(1777-1839)_-_Sir_Philip_Francis_-_NPG_334_-_National_Portrait_Gallery.jpg',
        'kind': 'image',
        'title': 'Sir Philip Francis by James Lonsdale',
        'shows': 'Half-length portrait of Sir Philip Francis, Hastings\' bitter rival on the Supreme Council of Bengal, National Portrait Gallery',
        'license': 'public-domain',
        'credit': 'James Lonsdale / National Portrait Gallery, London'
    },
    {
        'request': 'r191',
        'name': 'hastings_francis_duel_print',
        'url': get_commons_url("DUEL BETWEEN WARREN HASTINGS AND PHILIP FRANCIS..gif", None),
        'source': 'https://commons.wikimedia.org/wiki/File:DUEL_BETWEEN_WARREN_HASTINGS_AND_PHILIP_FRANCIS..gif',
        'kind': 'image',
        'title': 'The Duel between Warren Hastings and Philip Francis (1780)',
        'shows': 'Engraving of the dawn duel fought with pistols between Governor-General Warren Hastings and Councilor Philip Francis outside Calcutta',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r192',
        'name': 'chait_singh_benares_ghats_daniell',
        'url': get_commons_url("Dasasamadhi Ghat on the Ganges at Varanasi, Uttar Pradesh. C Wellcome V0050475.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Dasasamadhi_Ghat_on_the_Ganges_at_Varanasi,_Uttar_Pradesh._C_Wellcome_V0050475.jpg',
        'kind': 'image',
        'title': 'Dasaswamedh Ghat at Benares by Thomas Daniell',
        'shows': 'Aquatint of the riverfront ghats and temples of Benares on the Ganges where Hastings confronted Maharaja Chait Singh, Thomas Daniell',
        'license': 'public-domain',
        'credit': 'Wellcome Collection / Thomas Daniell'
    },
    {
        'request': 'r193',
        'name': 'begums_of_awadh_faizabad_print',
        'url': get_commons_url("Thomas Daniell - Faizabad (Fyzabad) - B2000.6.28 - Yale Center for British Art.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Thomas_Daniell_-_Faizabad_(Fyzabad)_-_B2000.6.28_-_Yale_Center_for_British_Art.jpg',
        'kind': 'image',
        'title': 'Faizabad Palace of the Begums of Awadh by Thomas Daniell',
        'shows': 'Coloured view of the palace ramparts and city of Faizabad, seat of the Dowager Begums of Awadh, by Thomas Daniell',
        'license': 'public-domain',
        'credit': 'Thomas Daniell / Yale Center for British Art'
    },
    {
        'request': 'r194',
        'name': 'asaf_ud_daula_portrait',
        'url': get_commons_url("Johann Zoffany (1733-1810) - Asaf-ud-Daula, Nawab of Oudh (1775–1797) - F106 - British Library.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Johann_Zoffany_(1733-1810)_-_Asaf-ud-Daula,_Nawab_of_Oudh_(1775%E2%80%931797)_-_F106_-_British_Library.jpg',
        'kind': 'image',
        'title': 'Nawab Asaf-ud-Daula of Awadh by Johann Zoffany',
        'shows': 'Standing portrait of Nawab Asaf-ud-Daula of Awadh in court robes and jeweled turban, painted at Lucknow by Johann Zoffany, British Library',
        'license': 'public-domain',
        'credit': 'Johann Zoffany / British Library'
    },
    {
        'request': 'r195',
        'name': 'pitt_the_younger_hoppner',
        'url': get_commons_url("William Pitt the Younger, by John Hoppner, 1805, oil on canvas - Stowe House - Buckinghamshire, England - DSC07119.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:William_Pitt_the_Younger,_by_John_Hoppner,_1805,_oil_on_canvas_-_Stowe_House_-_Buckinghamshire,_England_-_DSC07119.jpg',
        'kind': 'image',
        'title': 'William Pitt the Younger by John Hoppner',
        'shows': 'Standing three-quarter portrait of British Prime Minister William Pitt the Younger in dark coat with parliamentary papers',
        'license': 'public-domain',
        'credit': 'John Hoppner / Stowe House'
    },
    {
        'request': 'r196',
        'name': 'pitts_india_act_1784_text',
        'url': "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Indian_Constitutional_Documents_1773-1915.djvu/page15-1920px-Indian_Constitutional_Documents_1773-1915.djvu.jpg",
        'source': 'https://commons.wikimedia.org/wiki/File:Indian_Constitutional_Documents_1773-1915.djvu',
        'kind': 'document',
        'title': 'Pitt\'s India Act 1784 (24 Geo. III, c. 25)',
        'shows': 'Statutory text of Pitt\'s East India Company Act of 1784 establishing the Board of Control and dual system of government',
        'license': 'public-domain',
        'credit': 'Indian Constitutional Documents / Panchanandas Mukherji'
    },
    {
        'request': 'r197',
        'name': 'board_of_control_dundas_portrait',
        'url': get_commons_url("Henry Dundas, 1st Viscount Melville by Sir Thomas Lawrence.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Henry_Dundas,_1st_Viscount_Melville_by_Sir_Thomas_Lawrence.jpg',
        'kind': 'image',
        'title': 'Henry Dundas, 1st Viscount Melville by Sir Thomas Lawrence',
        'shows': 'Portrait of Henry Dundas, powerful head of the Board of Control overseeing the East India Company, National Portrait Gallery',
        'license': 'public-domain',
        'credit': 'Sir Thomas Lawrence / National Portrait Gallery, London'
    },
    {
        'request': 'r198',
        'name': 'edmund_burke_reynolds_portrait',
        'url': get_commons_url("Joshua Reynolds (1723-1792) (copy after studio of) - Edmund Burke (copy after an original of 1767–1769) - NPG 655 - National Portrait Gallery.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Joshua_Reynolds_(1723-1792)_(copy_after_studio_of)_-_Edmund_Burke_(copy_after_an_original_of_1767%E2%80%931769)_-_NPG_655_-_National_Portrait_Gallery.jpg',
        'kind': 'image',
        'title': 'Edmund Burke by Studio of Sir Joshua Reynolds',
        'shows': 'Three-quarter portrait of Whig orator and statesman Edmund Burke in powdered wig and dark coat, National Portrait Gallery',
        'license': 'public-domain',
        'credit': 'Studio of Sir Joshua Reynolds / National Portrait Gallery, London'
    },
    {
        'request': 'r199',
        'name': 'trial_of_warren_hastings_westminster_hall',
        'url': get_commons_url("A view of the tryal of Warren Hastings Esqr. before the Court of Peers in Westminster Hall on an impeachment delivered at the Bar of the House of Lords by the Commons of Great Britain in LCCN2006676687.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:A_view_of_the_tryal_of_Warren_Hastings_Esqr._before_the_Court_of_Peers_in_Westminster_Hall_on_an_impeachment_delivered_at_the_Bar_of_the_House_of_Lords_by_the_Commons_of_Great_Britain_in_LCCN2006676687.jpg',
        'kind': 'image',
        'title': 'The Trial of Warren Hastings in Westminster Hall (1788)',
        'shows': 'Grand panoramic engraving of Westminster Hall packed with the House of Lords, managers of the Commons, and spectators during the impeachment trial, Library of Congress',
        'license': 'public-domain',
        'credit': 'Edward Dayes / Library of Congress'
    },
    {
        'request': 'r200',
        'name': 'westminster_hall_interior_1790',
        'url': get_commons_url("Court of Kings Bench, Westminster Hall (Microcosm of London, plate 24) MET DP873997.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Court_of_Kings_Bench,_Westminster_Hall_(Microcosm_of_London,_plate_24)_MET_DP873997.jpg',
        'kind': 'image',
        'title': 'Interior of Westminster Hall by Rowlandson and Pugin',
        'shows': 'Coloured aquatint of the medieval timber roof and judicial courtroom inside Westminster Hall, Metropolitan Museum of Art',
        'license': 'public-domain',
        'credit': 'Thomas Rowlandson & Augustus Pugin / Metropolitan Museum of Art'
    },
    {
        'request': 'r201',
        'name': 'sheridan_reynolds_portrait',
        'url': get_commons_url("Richard Sheridan.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:Richard_Sheridan.jpg',
        'kind': 'image',
        'title': 'Richard Brinsley Sheridan, MP and Impeachment Manager',
        'shows': 'Portrait of playwright and Whig politician Richard Brinsley Sheridan, whose Begum speech electrified the trial',
        'license': 'public-domain',
        'credit': ''
    },
    {
        'request': 'r202',
        'name': 'charles_james_fox_portrait',
        'url': get_commons_url("Charles James Fox by Karl Anton Hickel.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Charles_James_Fox_by_Karl_Anton_Hickel.jpg',
        'kind': 'image',
        'title': 'Charles James Fox by Karl Anton Hickel',
        'shows': 'Oil portrait of Whig statesman Charles James Fox in buff and blue coat, National Portrait Gallery',
        'license': 'public-domain',
        'credit': 'Karl Anton Hickel / National Portrait Gallery, London'
    },
    {
        'request': 'r203',
        'name': 'gillray_hastings_caricature',
        'url': get_commons_url("James Gillray - The Political Banditti assailing the Saviour of India.jpg", None),
        'source': 'https://commons.wikimedia.org/wiki/File:James_Gillray_-_The_Political_Banditti_assailing_the_Saviour_of_India.jpg',
        'kind': 'image',
        'title': 'James Gillray: The Political Banditti assailing the Saviour of India (1786)',
        'shows': 'Famous political satire by James Gillray showing Burke, Fox, and Sheridan as armed highwaymen attacking Warren Hastings on an elephant laden with rupees',
        'license': 'public-domain',
        'credit': 'James Gillray / British Museum'
    },
    {
        'request': 'r204',
        'name': 'burke_charges_hastings_printed_1786',
        'url': "https://archive.org/download/articlesofcharge00hast/page/n5_w1600.jpg",
        'source': 'https://archive.org/details/articlesofcharge00hast',
        'kind': 'document',
        'title': 'Burke\'s Articles of Charge against Warren Hastings (1786)',
        'shows': 'Printed title page of the Articles of Charge of High Crimes and Misdemeanors against Warren Hastings presented to the House of Commons by Edmund Burke',
        'license': 'public-domain',
        'credit': 'Internet Archive / Library of Congress'
    },
    {
        'request': 'r205',
        'name': 'daylesford_house_hastings',
        'url': get_commons_url("Daylesford House - geograph.org.uk - 1951512.jpg", 1920),
        'source': 'https://commons.wikimedia.org/wiki/File:Daylesford_House_-_geograph.org.uk_-_1951512.jpg',
        'kind': 'image',
        'title': 'Daylesford House, Gloucestershire',
        'shows': 'Neoclassical mansion built by Warren Hastings in Gloucestershire following his retirement and acquittal from the impeachment trial',
        'license': 'cc-by-sa',
        'credit': 'Michael Dibb / Geograph'
    }
]

print(f"Total Chapter 11 items to download: {len(items)}")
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

print("\nFinished Chapter 11 downloads.")
