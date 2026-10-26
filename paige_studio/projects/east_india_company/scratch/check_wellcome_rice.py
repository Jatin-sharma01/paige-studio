import urllib.request
import urllib.parse
import json

title = "File:Husking and winnowing rice in Bengal; a man and four women at work Wellcome V0045265.jpg"
enc = urllib.parse.quote(title)
url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={enc}&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
req = urllib.request.Request(url, headers={'User-Agent': 'EastIndiaCompanyDocProject/1.0'})
try:
    with urllib.request.urlopen(req) as r:
        data = json.loads(r.read().decode('utf-8'))
        page = list(data['query']['pages'].values())[0]
        if 'imageinfo' in page:
            info = page['imageinfo'][0]
            meta = info['extmetadata']
            print(f"Dims: {info['width']}x{info['height']}")
            print(f"URL: {info['url']}")
            print(f"Artist: {meta.get('Artist', {}).get('value')}")
            print(f"License: {meta.get('LicenseShortName', {}).get('value')}")
            print(f"Desc: {meta.get('ImageDescription', {}).get('value')}")
        else:
            print("Not found")
except Exception as e:
    print(f"Error: {e}")
