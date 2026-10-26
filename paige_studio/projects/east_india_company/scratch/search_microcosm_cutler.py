import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

# 1. Search for Microcosm of London East India House on Commons
url = "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=Microcosm+of+London+East+India+House&srnamespace=6&format=json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 PaigeStudio/1.0'})
with urllib.request.urlopen(req) as resp:
    d = json.load(resp)
print("=== Microcosm East India House ===")
for r in d['query']['search']:
    print(r['title'])

# 2. Search for Cutler Street / Warehouses
url2 = "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=Cutler+Street+warehouse+OR+tea+warehouse+London&srnamespace=6&format=json"
req2 = urllib.request.Request(url2, headers={'User-Agent': 'Mozilla/5.0 PaigeStudio/1.0'})
with urllib.request.urlopen(req2) as resp:
    d2 = json.load(resp)
print("=== Cutler Street ===")
for r in d2['query']['search']:
    print(r['title'])
