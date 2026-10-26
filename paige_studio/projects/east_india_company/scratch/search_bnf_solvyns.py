import urllib.request
import urllib.parse
import json

url = "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=btv1b2300080m&srnamespace=6&srlimit=25&format=json"
req = urllib.request.Request(url, headers={'User-Agent': 'EastIndiaCompanyDocProject/3.0'})
try:
    with urllib.request.urlopen(req, timeout=10) as r:
        data = json.loads(r.read().decode('utf-8'))
        items = data.get('query', {}).get('search', [])
        print(f"Commons search btv1b2300080m: {len(items)} results")
        for x in items:
            print(" ", x['title'])
except Exception as e:
    print(f"Error: {e}")
