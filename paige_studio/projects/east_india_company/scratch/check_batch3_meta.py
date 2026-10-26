import urllib.request
import urllib.parse
import json
import time

USER_AGENT = 'EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)'

def get_info(t):
    enc = urllib.parse.quote(t)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={enc}&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            page = list(data['query']['pages'].values())[0]
            if 'imageinfo' in page:
                info = page['imageinfo'][0]
                return {
                    'title': t,
                    'width': info['width'],
                    'height': info['height'],
                    'url': info['url'],
                    'artist': info.get('extmetadata', {}).get('Artist', {}).get('value'),
                    'license': info.get('extmetadata', {}).get('LicenseShortName', {}).get('value'),
                    'desc': info.get('extmetadata', {}).get('ImageDescription', {}).get('value', '')[:120]
                }
    except Exception as e:
        print(f"Error {t}: {e}")
    return None

targets = [
    "File:India 1835 2 Mohurs.jpg",
    "File:British East India1 Mohur 1841 Gold UNC-BU Rare.jpg",
    "File:Patna seen from the Ganges, Bihar. Coloured aquatint by Thom Wellcome V0050469.jpg",
    "File:City of Patna, on the River Ganges, 19th century.jpg",
    "File:The Treaty of Allahabad, August 16, 1765.jpg"
]

for t in targets:
    res = get_info(t)
    if res:
        print(f"=== {res['title']} ===")
        print(f"  Dims: {res['width']}x{res['height']}")
        print(f"  URL: {res['url']}")
        print(f"  Artist: {res['artist']}")
        print(f"  License: {res['license']}")
        print(f"  Desc: {res['desc']}")
    time.sleep(1)
