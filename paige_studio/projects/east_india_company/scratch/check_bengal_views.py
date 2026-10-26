import urllib.request
import urllib.parse
import json
import time

time.sleep(3)
USER_AGENT = 'EastIndiaCompanyDocProject/2.0 (researcher@historicalmedia.org)'

titles = [
    "File:Edward Lear - Plains of Bengal, from above Siligoree - B1975.4.1593 - Yale Center for British Art.jpg",
    "File:Near Bandell on the River Hoogly - British Library X432 4(8).jpg",
    "File:A View of the Chitpore Road, Calcutta.jpg"
]

for t in titles:
    enc = urllib.parse.quote(t)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={enc}&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            page = list(data['query']['pages'].values())[0]
            if 'imageinfo' in page:
                info = page['imageinfo'][0]
                print(f"FOUND: {t} -> {info['width']}x{info['height']}")
                print(f"  URL: {info['url']}")
            else:
                print(f"NOT FOUND: {t}")
    except Exception as e:
        print(f"Error {t}: {e}")
    time.sleep(2)
