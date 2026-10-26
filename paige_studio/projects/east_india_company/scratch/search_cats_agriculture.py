import requests

UA = "EastIndiaCompanyDocProject/5.0 (history_doc_project@library.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

cats = [
    "Category:Company painting",
    "Category:Paintings of Bengal",
    "Category:Agriculture in India",
    "Category:Rice in India",
    "Category:Farming in India",
]

for cat in cats:
    url = "https://commons.wikimedia.org/w/api.php"
    params = {
        "action": "query",
        "list": "categorymembers",
        "cmtitle": cat,
        "cmtype": "subcat|file",
        "cmlimit": 20,
        "format": "json"
    }
    r = session.get(url, params=params, timeout=10)
    data = r.json()
    print(f"=== {cat} ===")
    for m in data.get("query", {}).get("categorymembers", []):
        print(f"  [{m.get('ns')}] {m['title']}")
