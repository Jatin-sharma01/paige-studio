import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

categories = [
    "Category:Thomas Daniell's Views of Calcutta",
    "Category:Company style paintings of occupations",
    "Category:Paintings by Thomas Daniell",
    "Category:Agriculture in India in art",
    "Category:Warren Hastings",
    "Category:British East India Company"
]

for cat in categories:
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle={urllib.parse.quote(cat)}&cmtype=file&cmlimit=30&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research)'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        print(f"=== {cat} ===")
        for m in d['query']['categorymembers']:
            print(' ', m['title'])
    except Exception as e:
        print(f"=== {cat} ERROR: {e}")
