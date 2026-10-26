import urllib.request
import urllib.parse
import json

USER_AGENT = 'EastIndiaCompanyDocProject/1.0 (contact: user@example.com)'

candidates = [
    "File:Painting of a nimbate Nader Shah in the Red Fort as a Mughal emperor. Delhi, ca.1739.jpg",
    "File:Nadir Shah at the sack of Delhi - Battle scene with Nader Shah on horseback, possibly by Muhammad Ali ibn Abd al-Bayg ibn Ali Quli Jabbadar, mid-18th century, Museum of Fine Arts, Boston.jpg",
    "File:Nader Shah on the Peacock Throne.jpg",
    "File:Nader Shah enthroned after his victory at Karnal.jpg",
    "File:Nadir Shah enters Delhi.jpg",
    "File:A court scene with Nadir Shah enthroned.jpg"
]

for title in candidates:
    enc = urllib.parse.quote(title)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={enc}&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            pages = data.get('query', {}).get('pages', {})
            for pid, pdata in pages.items():
                if 'imageinfo' in pdata:
                    info = pdata['imageinfo'][0]
                    desc = info.get('extmetadata', {}).get('ImageDescription', {}).get('value', '')[:100]
                    print(f"FOUND: {title} -> {info.get('width')}x{info.get('height')}")
                    print(f"  URL: {info.get('url')}")
                    print(f"  Desc: {desc}")
                else:
                    print(f"NOT FOUND: {title}")
    except Exception as e:
        print(f"ERROR: {title} -> {e}")
