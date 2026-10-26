import urllib.request
import urllib.parse
import json

queries = [
    ("mir_qasim", "Mir Qasim"),
    ("munger", "Munger Fort OR Monghyr"),
    ("patna_1763", "Patna 1763 OR Patna massacre"),
    ("buxar", "Battle of Buxar"),
    ("hector_munro", "Hector Munro"),
    ("shuja_ud_daula", "Shuja-ud-Daula Tilly Kettle"),
    ("diwani_clive", "grant of the Diwani Benjamin West"),
    ("allahabad_fort", "Allahabad Fort Daniell"),
    ("diwani_farman", "Diwani 1765 farman OR firman"),
    ("treaty_allahabad", "Treaty of Allahabad 1765")
]

for label, q in queries:
    url = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' + urllib.parse.quote(q) + '&srnamespace=6&format=json'
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        print(f"=== {label} ({q}) ===")
        for r in d['query']['search'][:4]:
            print(' ', r['title'])
    except Exception as e:
        print(f"=== {label} ERROR: {e}")
