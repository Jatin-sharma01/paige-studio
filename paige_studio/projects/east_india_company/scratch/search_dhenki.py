import requests
import sys

sys.stdout.reconfigure(encoding='utf-8')

UA = "EastIndiaCompanyDocProject/5.0 (history_doc_project@library.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

for q in ["dhenki", "dheki", "paddy Bengal painting", "ryot", "Bengal village Daniell", "Company school agriculture", "rice harvest painting India"]:
    url = "https://commons.wikimedia.org/w/api.php"
    params = {
        "action": "query",
        "list": "search",
        "srsearch": q,
        "srnamespace": 6,
        "format": "json",
        "srlimit": 6
    }
    r = session.get(url, params=params, timeout=10)
    data = r.json()
    print(f"=== {q} ===")
    for item in data.get("query", {}).get("search", []):
        print(" ", item["title"])
