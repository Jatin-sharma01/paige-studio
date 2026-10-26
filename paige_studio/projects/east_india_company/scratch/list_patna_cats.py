import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

USER_AGENT = 'EastIndiaCompanyDocProject/1.0 (contact: user@example.com)'

def list_cat(cat):
    enc = urllib.parse.quote(cat)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle=Category:{enc}&cmtype=file&cmlimit=50&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))
        return [x['title'] for x in res.get('query', {}).get('categorymembers', [])]
    except Exception as e:
        print(e)
        return []

print("=== Category:Patna painting ===")
for t in list_cat("Patna painting"):
    print(" ", t)

print("\n=== Category:Company style paintings of trades and occupations ===")
for t in list_cat("Company style paintings of trades and occupations"):
    print(" ", t)
