import json
import sys
from pathlib import Path
sys.path.insert(0, 'paige_studio/projects/obama_bailout/scratch')
import search_candidates

reqs_file = Path("paige_studio/projects/obama_bailout/assets/requests.json")
data = json.loads(reqs_file.read_text(encoding="utf-8"))

ch2_ids = ['r003', 'r004', 'r005', 'r019', 'r020', 'r021', 'r022', 'r023', 'r024', 'r025', 'r026', 'r027', 'r028', 'r029', 'r030', 'r031', 'r079']

for r_id in ch2_ids:
    req = next(r for r in data["requests"] if r["id"] == r_id)
    print(f"\n==========================================")
    print(f"ID: {req['id']} | Name: {req['name']} | Status: {req.get('status')}")
    print(f"Need: {req['need']}")
    searches = req.get('search', [])
    seen_titles = set()
    found = 0
    for s in searches:
        print(f"--- Search: {s} ---")
        candidates = search_candidates.search_commons(s, limit=4)
        for c in candidates:
            if c['title'] in seen_titles:
                continue
            seen_titles.add(c['title'])
            lic = c['license_mapped']
            print(f"  * {c['title']} ({c['width']}x{c['height']}) | Lic: {c['license_short']} -> {lic}")
            print(f"    Page: {c['page']}")
            print(f"    Date: {c['date']}")
            found += 1
            if found >= 5:
                break
        if found >= 5:
            break

