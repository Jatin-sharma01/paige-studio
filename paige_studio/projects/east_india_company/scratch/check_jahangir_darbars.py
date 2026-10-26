import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

USER_AGENT = 'EastIndiaCompanyDocProject/1.0 (contact: user@example.com)'

targets = [
    "File:'Abid. Jahangir Receives Prince Khurram, Ajmer, April 1616 Folio 192v from the Windsor Padshahnama, ca. 1635-36 The Royal Library, Windsor Castle.jpg",
    "File:Darbar of Jahangir (1620 AD).jpg",
    "File:Darbar of Jahangir, folio from the St. Petersburg Album (Russian Academy of Sciences E-14 f.22r).jpg",
    "File:Durbar scene of Jahangir.jpg"
]

for t in targets:
    enc = urllib.parse.quote(t)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={enc}&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))
        info = list(res['query']['pages'].values())[0]['imageinfo'][0]
        print(f"{t}: {info['width']}x{info['height']} ({info['size']} bytes)")
        print(f"  URL: {info['url']}")
    except Exception as e:
        print(f"Err {t}: {e}")
