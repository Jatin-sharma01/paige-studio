import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

queries = [
    ("r152_plough", "Bengal agriculture Company School OR peasant ploughing India"),
    ("r153_granary", "Bengal village Daniell OR Indian village grain"),
    ("r154_becher", "Richard Becher Murshidabad OR Murshidabad residency"),
    ("r155_cartier", "John Cartier Bengal OR Governor Cartier"),
    ("r156_hastings", "Warren Hastings Abbott OR Warren Hastings portrait"),
    ("r157_letter", "Warren Hastings letter OR Warren Hastings manuscript"),
    ("r160_rennell", "Rennell Bengal Atlas Birbhum OR Rennell map Bengal"),
    ("r161_harvest", "harvest Bengal Company School OR paddy Bengal"),
    ("r162_ruins", "Daniell ruins jungle OR Daniell Gaur OR Daniell Rajmahal"),
    ("r163_council", "Government House Calcutta Daniell OR Council House Calcutta"),
    ("r164_bania", "bania merchant Company School OR grain dealer India"),
    ("r165_monsoon", "monsoon storm painting India OR Daniell storm Ganges")
]

for label, q in queries:
    url = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' + urllib.parse.quote(q) + '&srnamespace=6&format=json&srlimit=5'
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        print(f"=== {label} ({q}) ===")
        for r in d['query']['search']:
            print(' ', r['title'])
    except Exception as e:
        print(f"=== {label} ERROR: {e}")
