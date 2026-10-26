import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = "https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle=Category:Maps_of_the_British_Raj&cmtype=file&cmlimit=15&format=json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 PaigeStudio/1.0'})
with urllib.request.urlopen(req) as resp:
    d = json.load(resp)
print("=== Category:Maps of the British Raj ===")
for m in d['query']['categorymembers']:
    print(m['title'])
