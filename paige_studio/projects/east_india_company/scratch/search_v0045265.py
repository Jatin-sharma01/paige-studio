import urllib.request
import urllib.parse
import json

USER_AGENT = 'EastIndiaCompanyDocProject/3.0 (academic_doc@historymedia.org)'

url = "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=V0045265&srnamespace=6&format=json"
req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
with urllib.request.urlopen(req) as r:
    data = json.loads(r.read().decode('utf-8'))
    print("V0045265 results:", data.get('query', {}).get('search', []))

url2 = "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=winnowing%20rice%20Wellcome&srnamespace=6&format=json"
req2 = urllib.request.Request(url2, headers={'User-Agent': USER_AGENT})
with urllib.request.urlopen(req2) as r2:
    data2 = json.loads(r2.read().decode('utf-8'))
    for x in data2.get('query', {}).get('search', []):
        print(" ", x['title'])
