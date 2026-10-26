import urllib.request
import urllib.parse
import json

def search(q):
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(q)}&srnamespace=6&format=json&srlimit=10"
    req = urllib.request.Request(url, headers={'User-Agent': 'EastIndiaCompanyDocProject/3.0'})
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode('utf-8'))
        return data['query']['search']

for r in search("V0045265"):
    print(r['title'])

for r in search("Wellcome rice Bengal"):
    print(r['title'])
