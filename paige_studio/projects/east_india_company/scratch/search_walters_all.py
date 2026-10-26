import requests

UA = "EastIndiaCompanyDocProject/5.0 (history_doc_project@library.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

url = "https://commons.wikimedia.org/w/api.php"
params = {
    "action": "query",
    "list": "search",
    "srsearch": "Walters 35176",
    "srnamespace": 6,
    "format": "json",
    "srlimit": 25
}
r = session.get(url, params=params, timeout=10)
for item in r.json().get("query", {}).get("search", []):
    print(item["title"])
