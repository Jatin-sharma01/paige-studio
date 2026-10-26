import requests

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

# Search Archive.org for this exact phrase
url = "https://archive.org/advancedsearch.php"
params = {
    "q": "\"raising the revenue on the remaining inhabitants\" OR \"diminution of the revenue should have kept\"",
    "fl[]": ["identifier", "title", "year", "creator"],
    "rows": 10,
    "output": "json"
}
r = session.get(url, params=params, timeout=15)
docs = r.json().get("response", {}).get("docs", [])
print(f"Found {len(docs)} documents on Archive.org:")
for d in docs:
    print(f"  {d.get('identifier')}: {d.get('title')} ({d.get('year')})")
