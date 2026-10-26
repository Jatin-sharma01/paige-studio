import requests
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

UA = "PaigeStudio/0.2 (faceless history channel research; educational/documentary)"
headers = {'User-Agent': UA}

url = "https://commons.wikimedia.org/w/api.php"
params = {
    "action": "query",
    "list": "search",
    "srsearch": "intitle:warehouse East India",
    "srnamespace": 6,
    "format": "json",
    "srlimit": 20
}
r = requests.get(url, params=params, headers=headers, timeout=10).json()
for s in r.get("query", {}).get("search", []):
    print(s["title"])
