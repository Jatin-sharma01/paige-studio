import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

queries = [
    ("excise", "The Bostonians Paying the Excise-man"),
    ("reid", "Robert Reid Boston Tea Party OR Boston Tea Party painting"),
    ("tea_chest", "Boston Tea Party tea chest OR tea chest"),
    ("bank_england", "Bank of England Malton OR Bank of England 1790"),
    ("north_npg", "Lord North NPG OR Frederick North"),
    ("mysore_war", "Battle of Pollilur OR Hyder Ali painting"),
    ("tea_auction", "East India House sale room OR East India House auction")
]

for label, q in queries:
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(q)}&srnamespace=6&format=json&srlimit=5"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) PaigeStudio/1.0'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        print(f"=== {label} ===")
        for r in d['query']['search']:
            print(' ', r['title'])
    except Exception as e:
        print(f"=== {label} ERROR: {e}")
    time.sleep(1.5)
