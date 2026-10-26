import urllib.request
import urllib.parse
import json

url = "https://archive.org/advancedsearch.php?q=title%3A(Les+Hindous)+creator%3A(Solvyns)&fl[]=identifier,title,volume&rows=10&output=json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req, timeout=10) as r:
        data = json.loads(r.read().decode('utf-8'))
        docs = data.get('response', {}).get('docs', [])
        print(f"Archive.org search: {len(docs)} docs")
        for d in docs:
            print(f"  {d.get('identifier')} | {d.get('title')} | {d.get('volume')}")
except Exception as e:
    print(f"Error: {e}")
