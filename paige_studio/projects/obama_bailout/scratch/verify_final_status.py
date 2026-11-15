import json
import os

with open('paige_studio/projects/obama_bailout/assets/requests.json', 'r', encoding='utf-8') as f:
    reqs_data = json.load(f)
reqs = reqs_data['requests']

with open('paige_studio/projects/obama_bailout/assets/index.json', 'r', encoding='utf-8') as f:
    idx_data = json.load(f)
assets = idx_data['assets']

downloaded_reqs = [r for r in reqs if r['status'] == 'downloaded']
open_reqs = [r for r in reqs if r['status'] == 'open']

print(f"Total requests: {len(reqs)}")
print(f"  Downloaded: {len(downloaded_reqs)}")
print(f"  Open: {len(open_reqs)}")
print(f"Total index assets: {len(assets)}")

# Verify all downloaded files exist on disk
missing_files = []
for a in assets:
    file_rel = a.get('file', '')
    p = os.path.join('paige_studio/projects/obama_bailout', file_rel)
    if not os.path.exists(p):
        missing_files.append((a.get('name', a.get('file')), p))

print(f"Assets missing on disk: {len(missing_files)}")
if missing_files:
    print("Missing (first 5):", missing_files[:5])

# Check the 14 redirected requests specifically
redirected_ids = ['r005', 'r012', 'r020', 'r025', 'r026', 'r035', 'r040', 'r045', 'r051', 'r055', 'r066', 'r069', 'r074', 'r086']
print("\n--- 14 Redirected Requests Status ---")
for rid in redirected_ids:
    r = next(item for item in reqs if item['id'] == rid)
    print(f"[{r['id']}] {r['name']} -> {r['status']}")
    if r['status'] == 'downloaded':
        matched = [a for a in assets if r['name'] in a.get('file', '')]
        if matched:
            print(f"      file: {matched[0]['file']} | license: {matched[0]['license']} | source: {matched[0]['source']}")
        else:
            print("      WARNING: not found in index.json!")
    else:
        print(f"      note: {r.get('note')[:100]}...")
