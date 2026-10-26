import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = "https://commons.wikimedia.org/w/api.php?action=query&titles=File:Indian_Constitutional_Documents_1773-1915.djvu&prop=imageinfo&iiprop=size|url&format=json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 PaigeStudio/1.0'})
with urllib.request.urlopen(req) as resp:
    d = json.load(resp)
print(d)
