import urllib.request
import urllib.parse
import json
import time

USER_AGENT = 'EastIndiaCompanyDocProject/3.0 (academic_doc@historymedia.org)'

url = "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=btv1b2300080m&srnamespace=6&srlimit=100&format=json"
req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
with urllib.request.urlopen(req) as r:
    data = json.loads(r.read().decode('utf-8'))
    items = data.get('query', {}).get('search', [])

print(f"Total results: {len(items)}")

# Let's inspect snippet or search specific keywords
def search_solvyns_bnf(term):
    url2 = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=btv1b2300080m%20{urllib.parse.quote(term)}&srnamespace=6&srlimit=10&format=json"
    req2 = urllib.request.Request(url2, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req2) as r2:
            d2 = json.loads(r2.read().decode('utf-8'))
            return [x['title'] for x in d2.get('query', {}).get('search', [])]
    except Exception as e:
        return []

terms = ["riz", "rice", "laboureur", "charrue", "plough", "tisserand", "weaver", "tauntee", "marchand", "banian", "grenier", "village"]
for t in terms:
    time.sleep(1.2)
    res = search_solvyns_bnf(t)
    if res:
        print(f"Keyword '{t}':")
        for x in res[:5]:
            print("  ", x)
