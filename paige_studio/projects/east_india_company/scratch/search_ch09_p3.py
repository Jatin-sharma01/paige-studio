import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

queries = [
    ("cartier", "Cartier Calcutta OR John Cartier governor"),
    ("hastings_doc", "Warren Hastings letter OR Warren Hastings document OR Warren Hastings 1772"),
    ("council_daniell", "Daniell Calcutta Council OR Daniell Calcutta Government House OR Government House Calcutta Daniell"),
    ("calcutta_1780", "Calcutta 1770 OR Calcutta 1780 print OR Old Government House Calcutta")
]

for label, q in queries:
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(q)}&srnamespace=6&format=json&srlimit=10"
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research)'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        print(f"=== {label} ===")
        for r in d['query']['search']:
            print(' ', r['title'])
    except Exception as e:
        print(f"=== {label} ERROR: {e}")
