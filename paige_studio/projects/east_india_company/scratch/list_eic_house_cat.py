import requests
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

UA = "PaigeStudio/0.2 (faceless history channel research; educational/documentary)"
headers = {'User-Agent': UA}

url = "https://commons.wikimedia.org/w/api.php"
params = {
    "action": "query",
    "list": "categorymembers",
    "cmtitle": "Category:East India House (London)",
    "cmlimit": 50,
    "format": "json"
}
r = requests.get(url, params=params, headers=headers, timeout=10).json()
for m in r.get("query", {}).get("categorymembers", []):
    print(m["title"])
