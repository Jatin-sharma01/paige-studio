import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = "https://archive.org/advancedsearch.php?q=title%3A%28Chinese+Repository%29+AND+volume%3A%288%29&fl[]=identifier,title,year&rows=5&output=json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 PaigeStudio/1.0'})
with urllib.request.urlopen(req) as resp:
    d = json.load(resp)
print("=== Chinese Repository ===")
for doc in d['response']['docs']:
    print(doc['identifier'], doc.get('title',''), doc.get('year',''))
