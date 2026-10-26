import sys
import urllib.request
import urllib.parse
import json
import time

sys.stdout.reconfigure(encoding='utf-8')

def search_commons(query, limit=5):
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(query)}&srnamespace=6&format=json&srlimit={limit}"
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudioBot/1.0 (contact@example.com)'})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.load(resp)
            return [x['title'] for x in data.get('query', {}).get('search', []) if not x['title'].endswith('.pdf') and not x['title'].endswith('.svg')]
    except Exception as e:
        return [str(e)]

searches = [
    ("r218", "Menjaud Naissance du roi de Rome"),
    ("r218", "Naissance du roi de Rome"),
    ("r218", "feu d'artifice naissance roi de Rome"),
    ("r221", "Napoleon Russian campaign map"),
    ("r221", "Invasion of Russia 1812 map"),
    ("r221", "West Point Russia 1812 map"),
    ("r231", "Moscow Kremlin 1812 painting"),
    ("r231", "Fyodor Alekseyev Kremlin"),
    ("r231", "Benjamin Patersen Moscow"),
    ("r241", "Berezina 1812 map"),
    ("r241", "Battle of Berezina map"),
    ("r241", "Berezina crossing map"),
    ("r285", "Waterloo campaign map 1815"),
    ("r285", "West Point Waterloo campaign map"),
    ("r285", "Waterloo 1815 map"),
    ("r304", "Saint Helena map 1815"),
    ("r304", "Saint Helena Longwood map"),
    ("r304", "Jamestown Saint Helena 1815"),
    ("r304", "Jamestown Saint Helena print"),
    ("r316", "Dome des Invalides photo"),
    ("r316", "Invalides dome Paris exterior"),
    ("r321", "drapeau premier empire 1804"),
    ("r321", "French imperial eagle flag standard"),
    ("r321", "Drapeau d'Austerlitz Invalides")
]

for tag, q in searches:
    res = search_commons(q, 4)
    print(f"=== {tag}: {q} ===")
    for r in res:
        print("  ", r)
    time.sleep(0.8)
