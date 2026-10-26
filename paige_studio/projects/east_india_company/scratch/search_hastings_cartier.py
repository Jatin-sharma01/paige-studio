import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

queries = [
    ("hastings_letter", "Warren Hastings letter"),
    ("hastings_manuscript", "Warren Hastings manuscript"),
    ("cartier_doc", "John Cartier"),
    ("council_calcutta", "Council House Calcutta"),
    ("grain_merchant", "grain merchant India painting")
]

for label, q in queries:
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(q)}&srnamespace=6&format=json&srlimit=8"
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        print(f"=== {label} ===")
        for r in d['query']['search']:
            print(' ', r['title'])
    except Exception as e:
        print(f"=== {label} ERROR: {e}")
