import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

USER_AGENT = 'EastIndiaCompanyDocProject/1.0 (contact: user@example.com)'

targets = [
    'File:William Hodges - A View of Part of the Palace of the Late Suja Dowla at Fizabad (Fyzabad) - B1978.43.1742 - Yale Center for British Art.jpg',
    'File:William Hodges - A View of Part of the Palace of the Late Nabob Siya ul Dowla at Fizabad (Fyzabad) - B1978.43.1750 - Yale Center for British Art.jpg'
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
