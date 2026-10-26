import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

USER_AGENT = 'EastIndiaCompanyDocProject/1.0 (contact: user@example.com)'

targets = [
    'File:A rice seller weighing out rice in an outdoor bazaar Wellcome V0045528.jpg',
    'File:A market man selling rice from his store. Gouache drawing. Wellcome V0045314.jpg',
    'File:Two Indian men - (left) operating a lathe and (right) weighing rice for sale (Wellcome Collection, 583226i, folio 15).jpg'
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
