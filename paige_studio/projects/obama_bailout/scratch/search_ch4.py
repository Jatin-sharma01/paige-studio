import json
import sys
from pathlib import Path
sys.path.insert(0, 'paige_studio/projects/obama_bailout/scratch')
import search_candidates

reqs_file = Path("paige_studio/projects/obama_bailout/assets/requests.json")
data = json.loads(reqs_file.read_text(encoding="utf-8"))

ch4_ids = ['r009', 'r010', 'r011', 'r012', 'r040', 'r041', 'r042', 'r043', 'r044', 'r045', 'r046', 'r047', 'r048', 'r078', 'r080', 'r081', 'r082']

for r_id in ch4_ids:
    req = next(r for r in data["requests"] if r["id"] == r_id)
    print(f"\n==========================================")
    print(f"ID: {req['id']} | Name: {req['name']}")
    print(f"Need: {req['need']}")
    searches = req.get('search', [])
    seen_titles = set()
    found = 0
    for s in searches:
        query = f"{s} filetype:bitmap"
        candidates = search_candidates.search_commons(query, limit=4)
        for c in candidates:
            if c['title'] in seen_titles:
                continue
            seen_titles.add(c['title'])
            print(f"  * {c['title']} ({c['width']}x{c['height']}) | Lic: {c['license_short']} -> {c['license_mapped']}")
            print(f"    Page: {c['page']}")
            print(f"    Date: {c['date']}")
            found += 1
            if found >= 4:
                break
        if found >= 4:
            break

