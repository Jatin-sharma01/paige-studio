import json
import sys
from search_candidates import search_commons

req_ids = [
    # Ch 5
    "r049", "r051", "r052", "r054", "r055", "r083", "r084", "r087",
    # Ch 6
    "r013", "r057", "r058", "r059", "r060", "r061", "r062",
    # Ch 7
    "r014", "r063", "r064", "r065", "r066", "r067", "r068", "r069",
    # Ch 8
    "r015", "r016", "r070", "r071", "r072", "r073", "r074", "r075", "r076", "r077", "r088"
]

with open("paige_studio/projects/obama_bailout/assets/requests.json", "r", encoding="utf-8") as f:
    data = json.load(f)

req_map = {r["id"]: r for r in data["requests"]}

for rid in req_ids:
    r = req_map.get(rid)
    if not r:
        continue
    print("=" * 80)
    print(f"[{r['id']}] {r['name']} (Ch {r.get('chapter')})")
    print(f"Need: {r.get('need')}")
    print(f"Search queries: {r.get('search')}")
    
    # Try searching with top queries
    found = False
    for q in r.get('search', [])[:2]:
        # Clean query for commons
        q_clean = q.replace("AP", "").replace("Reuters", "").replace("Getty", "").strip()
        results = search_commons(q_clean, limit=4)
        valid = [res for res in results if res['license_mapped'] in ('public-domain', 'us-government', 'cc0', 'cc-by', 'cc-by-sa', 'no-known-restrictions') and res['width'] >= 1200]
        if valid:
            print(f"  -> Found {len(valid)} candidates with query '{q_clean}':")
            for v in valid:
                print(f"     * {v['title']} ({v['width']}x{v['height']}, {v['license_mapped']})")
                print(f"       URL: {v['url']}")
                print(f"       Desc: {v['desc'][:100]}")
            found = True
            break
    if not found:
        print("  -> No immediate candidates found with default queries.")

