import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    # Sheridan
    'Richard Brinsley Sheridan by John Hoppner.jpg',
    'Richard Brinsley Sheridan by Sir Joshua Reynolds.jpg',
    'Richard Brinsley Sheridan.jpg',
    'Richard Brinsley Sheridan after Sir Joshua Reynolds.jpg',
    # Others to test resolutions
    'Warren Hastings by Sir Joshua Reynolds.jpg',
    'James Lonsdale (1777-1839) - Sir Philip Francis - NPG 334 - National Portrait Gallery.jpg',
    'Dasasamadhi Ghat on the Ganges at Varanasi, Uttar Pradesh. C Wellcome V0050475.jpg',
    'Thomas Daniell - Faizabad (Fyzabad) - B2000.6.28 - Yale Center for British Art.jpg',
    'Johann Zoffany (1733-1810) - Asaf-ud-Daula, Nawab of Oudh (1775–1797) - F106 - British Library.jpg',
    'William Pitt the Younger, by John Hoppner, 1805, oil on canvas - Stowe House - Buckinghamshire, England - DSC07119.jpg',
    'Joshua Reynolds (1723-1792) (copy after studio of) - Edmund Burke (copy after an original of 1767–1769) - NPG 655 - National Portrait Gallery.jpg',
    'A view of the tryal of Warren Hastings Esqr. before the Court of Peers in Westminster Hall on an impeachment delivered at the Bar of the House of Lords by the Commons of Great Britain in LCCN2006676687.jpg',
    'Court of Kings Bench, Westminster Hall (Microcosm of London, plate 24) MET DP873997.jpg',
    'Daylesford House - geograph.org.uk - 1951512.jpg'
]

titles = '|'.join(['File:' + f for f in test_files])
url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(titles)}&prop=imageinfo&iiprop=size|url|extmetadata&format=json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) PaigeStudio/1.0'})
try:
    with urllib.request.urlopen(req) as resp:
        d = json.load(resp)
    for p in d['query']['pages'].values():
        if 'imageinfo' in p:
            ii = p['imageinfo'][0]
            meta = ii.get('extmetadata', {})
            lic = meta.get('LicenseShortName', {}).get('value', 'Unknown')
            print(f"FOUND: {p['title']} -> {ii['width']}x{ii['height']} ({lic})")
            print(f"       url: {ii['url']}")
        else:
            print(f"NOT FOUND: {p['title']}")
except Exception as e:
    print("ERROR:", e)
