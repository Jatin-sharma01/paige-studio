import requests
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

# Search Yale Center for British Art (YCBA) API
url = "https://interactive.britishart.yale.edu/catalog?f%5Bformat_ssim%5D%5B%5D=print&q=East+India+Company+warehouse&utf8=%E2%9C%93"
# Or search web for YCBA East India warehouses
# Also check Commons for "East India Company's Warehouses" or "Warehouses of the East India Company"
url_commons = "https://commons.wikimedia.org/w/api.php"
params = {
    "action": "query",
    "list": "search",
    "srsearch": "East India warehouses OR Cutler Street warehouse OR East India Company warehouse",
    "srnamespace": 6,
    "format": "json",
    "srlimit": 20
}
r = requests.get(url_commons, params=params, headers={'User-Agent': 'PaigeStudio/0.2'}, timeout=10).json()
for s in r.get("query", {}).get("search", []):
    print(s["title"])
