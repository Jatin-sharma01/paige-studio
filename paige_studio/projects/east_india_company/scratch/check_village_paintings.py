import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

USER_AGENT = 'EastIndiaCompanyDocProject/1.0 (contact: user@example.com)'

targets = [
    'File:Daniell Bengal village.JPG',
    'File:Indian - Leaf from Bound Collection of 20 Miniatures Depicting Village Life - Walters 35176A.jpg',
    'File:Bodleian Library Indian paintings MS. Douce Or. a.3 fol04r.jpg'
]

for t in targets:
    enc = urllib.parse.quote(t)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={enc}&prop=imageinfo&iiprop=url|size&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))
        info = list(res['query']['pages'].values())[0]['imageinfo'][0]
        print(f"{t}: {info['width']}x{info['height']} ({info['size']} bytes)")
        print(f"  URL: {info['url']}")
    except Exception as e:
        print(e)
