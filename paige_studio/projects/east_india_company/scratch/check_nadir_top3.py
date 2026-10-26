import urllib.request
import urllib.parse
import json

USER_AGENT = 'EastIndiaCompanyDocProject/1.0 (contact: user@example.com)'

files = [
    "File:7 Muhammad Shah and Nadir Shah. 1740, Musee Guimet, Paris.jpg",
    "File:Nadir Shah on the Peacock Throne after his defeat of Muhammad Shah. ca. 1850, San Diego MOA.jpg",
    "File:Nadir Shah ordering a general massacre.jpg"
]

for title in files:
    enc = urllib.parse.quote(title)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={enc}&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            page = list(data['query']['pages'].values())[0]
            if 'imageinfo' in page:
                info = page['imageinfo'][0]
                meta = info.get('extmetadata', {})
                print(f"TITLE: {title}")
                print(f"  Dims: {info.get('width')}x{info.get('height')}")
                print(f"  URL: {info.get('url')}")
                print(f"  Artist: {meta.get('Artist', {}).get('value')}")
                print(f"  License: {meta.get('LicenseShortName', {}).get('value')}")
                print(f"  Desc: {meta.get('ImageDescription', {}).get('value', '')[:120]}")
    except Exception as e:
        print(f"Error {title}: {e}")
