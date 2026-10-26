import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

USER_AGENT = 'EastIndiaCompanyDocProject/1.0 (contact: user@example.com)'

def search_commons(q):
    enc = urllib.parse.quote(q)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={enc}&srnamespace=6&format=json&srlimit=8"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))
        return [x['title'] for x in res.get('query', {}).get('search', [])]
    except Exception as e:
        print(e)
        return []

for q in [
    "ploughing Indian painting",
    "farmer ploughing bullocks painting",
    "harvest India painting Company School",
    "cultivation of rice India painting",
    "Bengal village painting Daniell",
    "Tashrih al-aqvam"
]:
    print(f"=== {q} ===")
    for t in search_commons(q):
        print(" ", t)
