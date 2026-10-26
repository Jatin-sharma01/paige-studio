import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

queries = [
    # r152
    ("r152_plough", "ploughing India Company School OR ploughing Bengal OR cultivator Bengal"),
    # r154
    ("r154_becher", "Richard Becher OR Becher Murshidabad OR Resident at Murshidabad"),
    # r155
    ("r155_cartier", "John Cartier OR Governor Cartier OR Cartier Bengal"),
    # r157
    ("r157_hastings_doc", "Warren Hastings letter OR Warren Hastings document OR Warren Hastings 1772"),
    # r161
    ("r161_rice", "rice harvesting India painting OR reaping rice Bengal OR paddy field India painting"),
    # r163
    ("r163_council", "Government House Calcutta 1780 OR Old Government House Calcutta OR Council House Calcutta print"),
    # r165
    ("r165_storm", "monsoon storm painting Daniell OR storm over the Ganges OR storm Bengal painting")
]

for label, q in queries:
    url = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' + urllib.parse.quote(q) + '&srnamespace=6&format=json&srlimit=6'
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research)'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        print(f"=== {label} ({q}) ===")
        for r in d['query']['search']:
            print(' ', r['title'])
    except Exception as e:
        print(f"=== {label} ERROR: {e}")
