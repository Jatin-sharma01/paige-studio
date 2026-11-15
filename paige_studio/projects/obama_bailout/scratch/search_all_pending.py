import urllib.request
import urllib.parse
import json
import time

def search_commons(query, limit=5):
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(query)}&srnamespace=6&format=json&srlimit={limit}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Antigravity/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.load(resp)
            return [hit["title"] for hit in data.get("query", {}).get("search", [])]
    except Exception as e:
        return [f"ERR: {e}"]

with open("paige_studio/projects/obama_bailout/assets/requests.json", "r", encoding="utf-8") as f:
    data = json.load(f)

pending = [r for r in data.get("requests", []) if r.get("status") == "pending"]
print(f"Total pending to search: {len(pending)}")

for r in pending:
    req_id = r.get("id")
    name = r.get("name")
    search_q = r.get("search")
    if isinstance(search_q, list) and search_q:
        query = search_q[0]
    elif isinstance(search_q, str):
        query = search_q
    else:
        query = name.replace("_", " ")
    results = search_commons(query, limit=3)
    print(f"[{req_id}] {name} (query: '{query}'):")
    for res in results:
        print(f"   -> {res}")
    time.sleep(0.3)
