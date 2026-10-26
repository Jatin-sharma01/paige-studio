import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

for i in [1, 2, 3]:
    t = f"File:A Dutch account of Sir Thomas Roe's travel to Jahangir's court {i}.jpg"
    enc = urllib.parse.quote(t)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={enc}&prop=imageinfo&iiprop=url|size&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': 'EastIndiaDocBot/1.0 (contact: user@example.com)'})
    try:
        res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))
        info = list(res['query']['pages'].values())[0]['imageinfo'][0]
        print(f"{t}: {info['width']}x{info['height']} ({info['size']} bytes)")
        print(f"  URL: {info['url']}")
    except Exception as e:
        print(f"Error {t}: {e}")
