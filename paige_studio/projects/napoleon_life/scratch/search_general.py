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
    ("r325", "Delaroche Napoleon"),
    ("r326", "Gros Bonaparte Premier Consul"),
    ("r327", "Gros Bonaparte pont Arcole"),
    ("r328", "Meissonier Friedland 1807"),
    ("r328", "Meissonier 1814"),
    ("r329", "bicorne Napoleon Musee de l'Armee"),
    ("r329", "Napoleon hat bicorne"),
    ("r330", "aigle imperiale 1804 drapeau"),
    ("r330", "Imperial eagle standard France"),
    ("r331", "Detaille artillerie"),
    ("r331", "Napoleonic artillery battery painting"),
    ("r332", "Lady Butler Quatre Bras 28th Regiment"),
    ("r332", "infantry square Napoleonic painting"),
    ("r333", "Detaille Vive l'Empereur"),
    ("r333", "charge de cavalerie empire Detaille"),
    ("r334", "Dominique Jean Larrey painting"),
    ("r334", "chirurgien Larrey champ de bataille"),
    ("r335", "Napoleon bivouac carte tente"),
    ("r335", "Lejeune bivouac Austerlitz"),
    ("r336", "Napoleon dictant secretaire"),
    ("r336", "Napoleon cabinet de travail"),
    ("r337", "estafette empire napoleon"),
    ("r337", "estafette militaire cheval"),
    ("r338", "Europe 1815 map"),
    ("r338", "Europe 1812 map"),
    ("r339", "Coalitions against France map"),
    ("r339", "Napoleonic Wars map"),
    ("r340", "Napoleonic Wars battles chart"),
    ("r340", "Napoleonic Wars battles")
]

for tag, q in queries:
    res = search_commons(q, 3)
    print(f"=== {tag}: {q} ===")
    for r in res:
        print("  ", r)
    time.sleep(1.0)
