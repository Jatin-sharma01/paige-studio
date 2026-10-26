import requests

UA = "PaigeStudio/0.2 (faceless history channel research; educational/documentary)"
headers = {'User-Agent': UA}

# Search Archive.org for Statutes at Large 13 George III or 1773
url = "https://archive.org/advancedsearch.php"
params = {
    "q": "title:(\"Statutes at Large\") AND (1773 OR \"13 George III\" OR \"13 Geo. III\")",
    "fl[]": ["identifier", "title", "year", "volume"],
    "sort[]": "year asc",
    "rows": 15,
    "output": "json"
}
r = requests.get(url, params=params, headers=headers, timeout=10).json()
for doc in r.get("response", {}).get("docs", []):
    print(doc.get("identifier"), "|", doc.get("title"), "|", doc.get("year"))
