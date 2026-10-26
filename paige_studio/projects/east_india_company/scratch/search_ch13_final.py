import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

queries = [
    ("map_1857", "India 1857 map OR British India 1856 map"),
    ("beato_secundra", "Secundra Bagh Beato OR Sikandar Bagh Beato OR Lucknow 1858 Beato"),
    ("demolition", "East India House demolition OR Leadenhall Street demolition 1861"),
    ("dissolution", "East India Company 1874 OR East India Stock Dividend"),
    ("raj_map", "Imperial Gazetteer of India map OR British India 1890 map")
]

for label, q in queries:
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(q)}&srnamespace=6&format=json&srlimit=4"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 PaigeStudio/1.0'})
    try:
        with urllib.request.urlopen(req) as resp:
            d = json.load(resp)
        print(f"=== {label} ===")
        for r in d['query']['search']:
            print(' ', r['title'])
    except Exception as e:
        print(f"=== {label} ERROR: {e}")
    time.sleep(1.2)
