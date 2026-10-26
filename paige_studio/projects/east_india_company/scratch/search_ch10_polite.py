import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

queries = [
    # r168
    ("r168_fordyce", "Alexander Fordyce caricature OR Neale Fordyce 1772"),
    # r169
    ("r169_ayr", "Douglas Heron Ayr Bank note OR Scottish banknote 18th century"),
    # r170
    ("r170_bank_england", "Bank of England Threadneedle Street Thomas Malton OR Bank of England 1780"),
    # r172
    ("r172_court_room", "Microcosm of London East India House Court Room OR East India House Directors"),
    # r173
    ("r173_warehouse", "Cutler Street warehouses OR Leadenhall Street tea warehouse"),
    # r175
    ("r175_act", "13 George III c. 63 OR Regulating Act 1773"),
    # r176
    ("r176_tea_act", "13 George III c. 44 OR Tea Act 1773"),
    # r178
    ("r178_mysore", "Anglo-Mysore War painting OR Battle of Pollilur OR Hyder Ali battle"),
    # r179
    ("r179_excise", "The Bostonians Paying the Excise-Man OR Tarring and Feathering 1774"),
    # r180
    ("r180_currier", "The Destruction of Tea at Boston Harbor"),
    # r181
    ("r181_sartain", "Boston Tea Party Sartain OR Boston Tea Party 1773"),
    # r183
    ("r183_boston_map", "Boston Harbor 1774 map OR Boston Harbor 1775"),
    # r185
    ("r185_ships", "Boston Tea Party painting Robert Reid OR Dartmouth Eleanor Beaver"),
    # r186
    ("r186_chest", "Boston Tea Party chest OR tea chest East India"),
    # r187
    ("r187_broadside", "Boston Tea Party broadside OR tea meeting broadside Boston 1773")
]

for label, q in queries:
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(q)}&srnamespace=6&format=json&srlimit=4"
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research; polite)'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        print(f"=== {label} ===")
        for r in d['query']['search']:
            print(' ', r['title'])
    except Exception as e:
        print(f"=== {label} ERROR: {e}")
    time.sleep(1.2)
