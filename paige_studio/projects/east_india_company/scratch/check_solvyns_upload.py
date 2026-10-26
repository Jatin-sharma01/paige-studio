import urllib.request
import urllib.parse
import json

title = "File:Rice harvest in 1790s India.gif"
enc = urllib.parse.quote(title)
url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={enc}&prop=imageinfo&iiprop=url|comment|user|size&format=json"
req = urllib.request.Request(url, headers={'User-Agent': 'EastIndiaCompanyDocProject/3.0'})
with urllib.request.urlopen(req) as r:
    data = json.loads(r.read().decode('utf-8'))
    page = list(data['query']['pages'].values())[0]
    info = page['imageinfo'][0]
    print(info)
