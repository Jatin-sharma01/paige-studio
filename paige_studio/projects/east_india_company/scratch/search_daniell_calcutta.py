import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=Thomas+Daniell+Calcutta+filetype%3Abitmap&srnamespace=6&format=json&srlimit=15"
req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2'})
with urllib.request.urlopen(req) as resp:
    d = json.load(resp)

for r in d['query']['search']:
    print(r['title'])
