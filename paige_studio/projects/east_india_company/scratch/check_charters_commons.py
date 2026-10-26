import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

# Check Charters and Statutes on Commons
url = "https://commons.wikimedia.org/w/api.php?action=query&titles=File:A_Collection_of_Charters_and_Statutes_relating_to_the_East_India_Company.pdf&prop=imageinfo&iiprop=size|url|pageimages&format=json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 PaigeStudio/1.0'})
with urllib.request.urlopen(req) as resp:
    d = json.load(resp)
print(d)
