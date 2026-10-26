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
    ("r060", "Pierre Augereau Gerard"),
    ("r060", "Pierre Augereau portrait"),
    ("r060", "General Augereau portrait"),
    ("r063", "Bataille de Montenotte Bagetti"),
    ("r063", "Bataille de Montenotte"),
    ("r063", "Bataille de Mondovi Bagetti"),
    ("r065", "Entree de Bonaparte a Milan"),
    ("r065", "Bonaparte entrant a Milan"),
    ("r065", "Bonaparte a Milan 1796"),
    ("r069", "Siege de Mantoue 1796"),
    ("r069", "Siege of Mantua map"),
    ("r069", "Plan siege Mantoue"),
    ("r071", "Jean-Baptiste Muiron"),
    ("r071", "Mort de Muiron Arcole"),
    ("r071", "Muiron Arcole"),
    ("r089", "Entree de Bonaparte au Caire"),
    ("r089", "Bonaparte entrant au Caire"),
    ("r089", "Bonaparte au Caire peinture")
]

for tag, q in searches:
    res = search_commons(q, 4)
    print(f"=== {tag}: {q} ===")
    for r in res:
        print("  ", r)
    time.sleep(0.8)
