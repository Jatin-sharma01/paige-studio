import urllib.request
import urllib.parse
import json

queries = [
    'Category:Robert Clive',
    'Category:Paintings by Thomas Daniell',
    'Category:Views of Calcutta by Thomas Daniell',
    'Category:Company style'
]

for cat in queries:
    url = f'https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle={urllib.parse.quote(cat)}&cmlimit=30&format=json'
    req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        print(f"=== {cat} ===")
        for m in d['query']['categorymembers']:
            print(' ', m['title'])
    except Exception as e:
        print(f"=== {cat} ERROR: {e}")
