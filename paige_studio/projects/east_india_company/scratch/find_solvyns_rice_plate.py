import urllib.request
import urllib.parse
import json
import time

USER_AGENT = 'EastIndiaCompanyDocProject/3.0 (academic_doc@historymedia.org)'

# Let's check plate titles from 180 to 253
for num in range(190, 254):
    title = f"File:Illustrations de Les Hindous - Frans Balthazar Solvyns, grav. ; Georg Bernhard Depping, Frans Balthazar Solvyns, aut. du texte - btv1b2300080m ({num:03d} of 253).jpg"
    enc = urllib.parse.quote(title)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={enc}&prop=imageinfo&iiprop=extmetadata&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            page = list(data['query']['pages'].values())[0]
            if 'imageinfo' in page:
                meta = page['imageinfo'][0]['extmetadata']
                desc = meta.get('ImageDescription', {}).get('value', '')
                obj = meta.get('ObjectName', {}).get('value', '')
                print(f"[{num}] {obj} | {desc[:60]}")
    except Exception as e:
        print(f"Error {num}: {e}")
    time.sleep(0.5)
