import urllib.request
import urllib.parse
import json
import time

USER_AGENT = 'EastIndiaCompanyDocProject/3.0 (academic_doc@historymedia.org)'

# Let's search Commons for "btv1b2300080m" and "RIZ" or "Rice"
url = "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=btv1b2300080m%20RIZ&srnamespace=6&format=json"
req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
with urllib.request.urlopen(req) as r:
    data = json.loads(r.read().decode('utf-8'))
    items = data.get('query', {}).get('search', [])
    print(f"Results for RIZ: {len(items)}")
    for x in items:
        print(" ", x['title'])
