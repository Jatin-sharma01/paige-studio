import urllib.request
import urllib.parse
import json

queries = [
    'Company School weaver',
    'Company painting textile',
    'Company School merchant',
    'East India Company servant painting',
    'Indian weavers'
]

for q in queries:
    url = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' + urllib.parse.quote(q) + '&srnamespace=6&format=json'
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)'})
    with urllib.request.urlopen(req) as resp:
        d = json.load(resp)
    print(f"=== {q} ===")
    for r in d['query']['search'][:5]:
        print(' ', r['title'])
