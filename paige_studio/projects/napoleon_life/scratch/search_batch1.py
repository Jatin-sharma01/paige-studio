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
            return [x['title'] for x in data.get('query', {}).get('search', []) if not x['title'].endswith('.pdf')]
    except Exception as e:
        return [str(e)]

searches = [
    ("r012", "Carte de la Corse 1769"),
    ("r012", "Bellin Corse"),
    ("r012", "Cassini Corse"),
    ("r019", "Bonaparte a Brienne"),
    ("r019", "Napoleon Brienne neige"),
    ("r019", "Bonaparte Brienne bataille de boules de neige"),
    ("r022", "Valence Dauphine gravure"),
    ("r022", "Auxonne gravure"),
    ("r022", "Auxonne ecole d'artillerie"),
    ("r029", "Lucien Bonaparte Fabre"),
    ("r029", "Lucien Bonaparte portrait"),
    ("r046", "Martinique Fort-Royal 18th century"),
    ("r046", "Martinique gravure 18e siecle"),
    ("r046", "Martinique plantation 18th century"),
    ("r050", "Plan de Paris Verniquet Tuileries"),
    ("r050", "Plan Verniquet 1791"),
    ("r050", "Plan de Paris 1790"),
    ("r055", "Mariage de Napoleon et Josephine"),
    ("r055", "Acte de mariage Napoleon Josephine"),
    ("r055", "Mariage Bonaparte Josephine gravure")
]

for tag, q in searches:
    res = search_commons(q, 4)
    print(f"=== {tag}: {q} ===")
    for r in res:
        print("  ", r)
    time.sleep(0.8)
