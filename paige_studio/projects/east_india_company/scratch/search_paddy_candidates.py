import requests
import json

UA = "EastIndiaCompanyDocProject/5.0 (history_doc_project@library.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

# Search for images in categories related to Indian agriculture and Company School
queries = [
    "paddy India painting",
    "harvest India painting",
    "reaping India painting",
    "agriculture Bengal painting",
    "rice cultivation India",
    "Company School agriculture",
    "dhenki Bengal",
    "ryot Bengal",
    "cultivator India painting",
    "peasant Bengal painting"
]

for q in queries:
    url = "https://commons.wikimedia.org/w/api.php"
    params = {
        "action": "query",
        "list": "search",
        "srsearch": q,
        "srnamespace": 6,
        "format": "json",
        "srlimit": 5
    }
    r = session.get(url, params=params, timeout=10)
    if r.status_code == 200:
        data = r.json()
        print(f"=== {q} ===")
        for item in data.get("query", {}).get("search", []):
            print(" ", item["title"])
    else:
        print(f"Error {r.status_code} for {q}")
