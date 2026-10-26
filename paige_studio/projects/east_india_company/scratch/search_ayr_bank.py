import requests

UA = "PaigeStudio/0.2 (faceless history channel research; educational/documentary)"
headers = {'User-Agent': UA}

# Search British Museum or other sources
# Let's search British Museum for Douglas Heron
url = "https://www.britishmuseum.org/api/_search"
params = {"keyword": "Douglas Heron"}
try:
    r = requests.get(url, params=params, headers=headers, timeout=10)
    print("BM status:", r.status_code)
    if r.status_code == 200:
        data = r.json()
        print("BM hits:", data.get("hits", {}).get("total"))
        for h in data.get("hits", {}).get("hits", [])[:5]:
            print(h.get("_source", {}).get("title"))
except Exception as e:
    print("BM error:", e)

# Also check Archive.org for Ayr Bank Douglas Heron
url_ia = "https://archive.org/advancedsearch.php"
params_ia = {
    "q": "Douglas Heron Ayr Bank",
    "fl[]": ["identifier", "title", "year", "mediatype"],
    "output": "json"
}
try:
    r_ia = requests.get(url_ia, params=params_ia, headers=headers, timeout=10)
    docs = r_ia.json().get("response", {}).get("docs", [])
    print("IA docs count:", len(docs))
    for d in docs:
        print(" ", d.get("identifier"), "|", d.get("title"))
except Exception as e:
    print("IA error:", e)
