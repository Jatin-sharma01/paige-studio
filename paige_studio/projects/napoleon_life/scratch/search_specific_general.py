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
            return [x['title'] for x in data.get('query', {}).get('search', [])]
    except Exception as e:
        return [str(e)]

queries = [
    ("r334", "Larrey bataille"),
    ("r334", "ambulance volante Larrey"),
    ("r334", "Larrey blesses"),
    ("r334", "ambulance chirurgicale empire"),
    ("r338", "Europe 1812 map"),
    ("r338", "Europe 1815 map"),
    ("r338", "Map Napoleonic Europe"),
    ("r339", "Coalition wars map"),
    ("r339", "Napoleonic Wars coalitions"),
    ("r340", "Napoleonic Wars battles table"),
    ("r340", "List of Napoleonic battles"),
    ("r340", "battles of the Napoleonic wars")
]

for tag, q in queries:
    res = search_commons(q, 4)
    print(f"=== {tag}: {q} ===")
    for r in res:
        print("  ", r)
    time.sleep(1.0)
