import urllib.request
import urllib.parse
import json

title = "File:Painting of a nimbate Nader Shah in the Red Fort as a Mughal emperor. Delhi, ca.1739.jpg"
enc = urllib.parse.quote(title)
url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={enc}&prop=imageinfo&iiprop=url|extmetadata&format=json"
req = urllib.request.Request(url, headers={'User-Agent': 'EastIndiaCompanyDocProject/1.0'})
with urllib.request.urlopen(req) as r:
    data = json.loads(r.read().decode('utf-8'))
    page = list(data['query']['pages'].values())[0]
    meta = page['imageinfo'][0]['extmetadata']
    for k in ['ObjectName', 'ImageDescription', 'Artist', 'Credit', 'LicenseShortName', 'UsageTerms']:
        print(f"{k}: {meta.get(k, {}).get('value')}")
