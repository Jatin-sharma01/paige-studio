import json
import urllib.request
import urllib.parse
import time

PROJ_DIR = "paige_studio/projects/obama_bailout"
with open(f"{PROJ_DIR}/assets/requests.json", "r", encoding="utf-8") as f:
    reqs = json.load(f).get("requests", [])

rejected = [r for r in reqs if str(r.get("note", "")).startswith("REJECTED")]
print(f"Total rejected/open requests to examine: {len(rejected)}")

HEADERS = {"User-Agent": "AntigravityDownloaderAudit/1.0 (educational research bot)"}

def search_commons(query, limit=4):
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(query)}&srnamespace=6&format=json&srlimit={limit}"
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.load(resp)
            return [h["title"] for h in data.get("query", {}).get("search", [])]
    except Exception as e:
        return [f"ERR: {e}"]

def search_loc(query, limit=3):
    url = f"https://www.loc.gov/search/?q={urllib.parse.quote(query)}&fo=json&c={limit}"
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.load(resp)
            results = data.get("results", [])
            items = []
            for r in results:
                title = r.get("title", "")
                url_item = r.get("id", "")
                items.append(f"{title} ({url_item})")
            return items
    except Exception as e:
        return [f"ERR: {e}"]

audit_results = {}
for idx, r in enumerate(rejected):
    req_id = r["id"]
    name = r["name"]
    need = r["need"]
    search_terms = r.get("search", [name.replace("_", " ")])
    primary_term = search_terms[0] if search_terms else name.replace("_", " ")
    
    print(f"[{idx+1}/45] Searching {req_id}: {name} -> '{primary_term}'")
    hits_commons = search_commons(primary_term)
    time.sleep(1.2)
    
    # Try a broader query if 0 hits
    hits_commons_broad = []
    if not hits_commons or all("ERR" in h for h in hits_commons):
        broad_q = name.replace("_", " ")
        hits_commons_broad = search_commons(broad_q)
        time.sleep(1.2)
        
    audit_results[req_id] = {
        "name": name,
        "need": need,
        "primary_term": primary_term,
        "commons": hits_commons,
        "commons_broad": hits_commons_broad
    }

with open(f"{PROJ_DIR}/scratch/audit_search_results.json", "w", encoding="utf-8") as f:
    json.dump(audit_results, f, indent=2)

print("Search finished! Saved to scratch/audit_search_results.json")

