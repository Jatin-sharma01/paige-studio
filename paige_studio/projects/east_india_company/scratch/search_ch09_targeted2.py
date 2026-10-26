import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

searches = [
    ("plough", "ploughing Wellcome OR plough bullock gouache OR ryot ploughing"),
    ("council", "Council House Calcutta OR Government House Calcutta Daniell -category:pdf -category:djvu"),
    ("storm", "storm Ganges OR rain Bengal Daniell OR monsoon Ganges"),
    ("harvest", "paddy Bengal OR rice harvest India painting OR harvesting rice gouache"),
    ("cartier", "Cartier Governor Bengal OR John Cartier"),
    ("hastings_forrest", "administration of Warren Hastings Forrest page")
]

for label, q in searches:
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
