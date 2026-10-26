import urllib.request
import urllib.parse
import json

def search(q):
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(q)}&srnamespace=6&format=json&srlimit=15"
    req = urllib.request.Request(url, headers={'User-Agent': 'EastIndiaCompanyDocProject/3.0'})
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode('utf-8'))
        return data['query']['search']

results = search("Husking and winnowing rice Bengal")
for r in results:
    print(r['title'])

print("--- harvesting rice ---")
results2 = search("harvesting rice India painting OR gouache OR aquatint")
for r in results2:
    print(r['title'])
