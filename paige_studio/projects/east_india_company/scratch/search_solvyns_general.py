import urllib.request
import json

url = "https://archive.org/advancedsearch.php?q=Solvyns&fl[]=identifier,title,date&rows=15&output=json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req, timeout=10) as r:
        data = json.loads(r.read().decode('utf-8'))
        docs = data.get('response', {}).get('docs', [])
        for d in docs:
            print(f"{d.get('identifier')} | {d.get('title')}")
except Exception as e:
    print(f"Error: {e}")
