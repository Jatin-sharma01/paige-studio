import urllib.request
import urllib.parse
import json

USER_AGENT = 'EastIndiaCompanyDocProject/3.0 (academic_doc@historymedia.org)'

targets = [
    "File:The Writers' Buildings, Calcutta LACMA M.2010.158a-b (1 of 3).jpg",
    "File:Near Bandell on the River Hoogly - British Library X432 4(8).jpg"
]

for t in targets:
    enc = urllib.parse.quote(t)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={enc}&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    with urllib.request.urlopen(req) as r:
        data = json.loads(r.read().decode('utf-8'))
        page = list(data['query']['pages'].values())[0]
        info = page['imageinfo'][0]
        meta = info['extmetadata']
        print(f"TITLE: {t}")
        print(f"  Dims: {info['width']}x{info['height']}")
        print(f"  URL: {info['url']}")
        print(f"  Artist: {meta.get('Artist', {}).get('value')}")
        print(f"  License: {meta.get('LicenseShortName', {}).get('value')}")
        print(f"  Desc: {meta.get('ImageDescription', {}).get('value', '')[:120]}")
