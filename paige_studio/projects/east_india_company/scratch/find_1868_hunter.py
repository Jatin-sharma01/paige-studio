import requests

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

url = "https://archive.org/advancedsearch.php"
params = {
    "q": "title:(The Annals of Rural Bengal) AND date:1868",
    "fl[]": ["identifier", "title", "year", "creator"],
    "sort[]": "downloads desc",
    "rows": 10,
    "page": 1,
    "output": "json"
}
r = session.get(url, params=params, timeout=15)
docs = r.json().get("response", {}).get("docs", [])
print(f"Found {len(docs)} 1868 editions on Archive.org:")
for d in docs:
    print(f"  {d.get('identifier')}: {d.get('title')} ({d.get('year')})")
