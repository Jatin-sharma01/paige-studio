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
    ("r127", "General Desaix portrait"),
    ("r127", "Louis Charles Antoine Desaix portrait"),
    ("r127", "Desaix painting"),
    ("r128", "Mort de Desaix Marengo"),
    ("r128", "Death of Desaix Marengo"),
    ("r128", "Debret Mort de Desaix"),
    ("r139", "Louisiana Purchase Treaty 1803"),
    ("r139", "Louisiana Purchase Treaty page 1"),
    ("r139", "Louisiana Purchase document"),
    ("r141", "duc d'Enghien portrait"),
    ("r141", "Louis Antoine duc d Enghien"),
    ("r141", "Duc d Enghien painting"),
    ("r155", "Camp de Boulogne Debret"),
    ("r155", "Distribution des aigles Boulogne"),
    ("r155", "Camp de Boulogne 1804"),
    ("r158", "Reddition d'Ulm Thevenin"),
    ("r158", "Capitulation of Ulm Thevenin"),
    ("r185", "Michel Ney Gerard"),
    ("r185", "Marechal Ney portrait"),
    ("r185", "Marshal Ney painting")
]

for tag, q in searches:
    res = search_commons(q, 4)
    print(f"=== {tag}: {q} ===")
    for r in res:
        print("  ", r)
    time.sleep(0.8)
