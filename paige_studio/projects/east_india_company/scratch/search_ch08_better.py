import urllib.request
import urllib.parse
import json

queries = [
    ("buxar", "Buxar battle OR Buxar 1764"),
    ("clive_npg", "Robert Clive Nathaniel Dance OR Thomas Gainsborough Clive"),
    ("zamindar", "zamindar painting OR revenue collector Company School"),
    ("writers_court", "Writers Building Calcutta OR Old Court House Calcutta Daniell"),
    ("monghyr_daniell", "Monghyr Daniell OR Fort of Monghyr")
]

for label, q in queries:
    url = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' + urllib.parse.quote(q) + '&srnamespace=6&format=json&srlimit=8'
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        print(f"=== {label} ({q}) ===")
        for r in d['query']['search']:
            print(' ', r['title'])
    except Exception as e:
        print(f"=== {label} ERROR: {e}")
