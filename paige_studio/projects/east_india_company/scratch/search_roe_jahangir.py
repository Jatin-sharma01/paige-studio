import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

USER_AGENT = 'EastIndiaCompanyDocProject/1.0 (https://github.com/user; project-doc@example.com)'

def search_commons(q):
    enc = urllib.parse.quote(q)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={enc}&srnamespace=6&format=json&srlimit=5"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            return [x['title'] for x in data.get('query', {}).get('search', [])]
    except Exception as e:
        print(f"Error {q}: {e}")
        return []

queries = [
    "Jahangir Sir Thomas Roe British Museum",
    "Jahangir Sir Thomas Roe robe of honour",
    "Jahangir courtier robe of honour",
    "Sir Thomas Roe Ajmer Rothenstein",
    "Sir Thomas Roe Ajmer St Stephen"
]

for q in queries:
    print(f"Query: {q}")
    res = search_commons(q)
    for t in res:
        print("  ", t)
    time.sleep(2)
