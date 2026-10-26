import json, sys

sys.stdout.reconfigure(encoding='utf-8')

round2_ids = [
    # Batch 1 (6)
    'r015', 'r021', 'r050', 'r051', 'r053', 'r056',
    # Batch 2 (5)
    'r091', 'r096', 'r098', 'r107', 'r108',
    # Batch 3 (5)
    'r127', 'r132', 'r135', 'r139', 'r146',
    # Batch 4 (8)
    'r152', 'r153', 'r155', 'r157', 'r158', 'r161', 'r163', 'r164',
    # Batch 5 (5)
    'r169', 'r173', 'r174', 'r175', 'r176',
    # Batch 6 (4)
    'r193', 'r195', 'r196', 'r204',
    # Batch 7 (7)
    'r209', 'r212', 'r233', 'r244', 'r245', 'r246', 'r249'
]

with open('projects/east_india_company/assets/requests.json', 'r', encoding='utf-8') as f:
    reqs_data = json.load(f)

req_map = {r['id']: r for r in reqs_data['requests']}

with open('projects/east_india_company/assets/index.json', 'r', encoding='utf-8') as f:
    index_data = json.load(f)

# build map from slug/stem of file in index_data['assets']
index_map = {}
for a in index_data.get('assets', []):
    fpath = a.get('file', '')
    stem = fpath.split('/')[-1].split('.')[0]
    index_map[stem] = a

downloaded_count = 0
open_count = 0

print("=== ROUND 2 AUDIT: 40 REPLACEMENT REQUESTS ===")
for idx, rid in enumerate(round2_ids, 1):
    r = req_map.get(rid)
    status = r.get('status')
    name = r.get('name')
    if status == 'downloaded':
        downloaded_count += 1
        idx_entry = index_map.get(name, {})
        shows = idx_entry.get('shows', 'MISSING')
        path = idx_entry.get('file', 'MISSING')
        lic = idx_entry.get('license', 'MISSING')
        print(f"{idx:02d}. [{status.upper()}] {rid}: {name}")
        print(f"    File: {path} ({lic})")
        print(f"    Shows: {shows[:120]}...")
    else:
        open_count += 1
        note = r.get('note', '')
        print(f"{idx:02d}. [{status.upper()}] {rid}: {name}")
        print(f"    Note: {note}")

print(f"\n==========================================")
print(f"Total: {len(round2_ids)} requests")
print(f"Downloaded & verified: {downloaded_count}")
print(f"Documented & left open: {open_count}")
print(f"==========================================")
