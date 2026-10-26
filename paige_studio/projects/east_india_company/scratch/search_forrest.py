import requests

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

url = "https://archive.org/advancedsearch.php"
params = {
    "q": "creator:(Forrest) AND title:(Warren Hastings) AND mediatype:(texts)",
    "fl[]": ["identifier", "title", "year"],
    "rows": 10,
    "output": "json"
}
r = session.get(url, params=params, timeout=15)
docs = r.json().get("response", {}).get("docs", [])
print(f"Found {len(docs)} Forrest books:")
for d in docs:
    print(f"  {d.get('identifier')}: {d.get('title')} ({d.get('year')})")

# Also search for "Extract of a letter from the President and Council at Fort William in Bengal, to the Court of Directors, dated 3d November 1772"
url2 = "https://archive.org/advancedsearch.php"
params2 = {
    "q": "\"3d November 1772\" OR \"3rd November 1772\"",
    "fl[]": ["identifier", "title", "year"],
    "rows": 10,
    "output": "json"
}
r2 = session.get(url2, params=params2, timeout=15)
docs2 = r2.json().get("response", {}).get("docs", [])
print(f"\nFound {len(docs2)} 3 Nov 1772 books:")
for d in docs2:
    print(f"  {d.get('identifier')}: {d.get('title')} ({d.get('year')})")
