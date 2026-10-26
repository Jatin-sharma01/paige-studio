import os, json, sys

sys.stdout.reconfigure(encoding='utf-8')

cwd = r'c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio'
project_dir = os.path.join(cwd, 'projects', 'east_india_company')
assets_dir = os.path.join(project_dir, 'assets')
index_path = os.path.join(assets_dir, 'index.json')
requests_path = os.path.join(assets_dir, 'requests.json')

round2_ids = [
    'r015', 'r021', 'r050', 'r051', 'r053', 'r056',
    'r091', 'r096', 'r098', 'r107', 'r108',
    'r127', 'r132', 'r135', 'r139', 'r146',
    'r152', 'r153', 'r155', 'r157', 'r158', 'r161', 'r163', 'r164',
    'r169', 'r173', 'r174', 'r175', 'r176',
    'r193', 'r195', 'r196', 'r204',
    'r209', 'r212', 'r233', 'r244', 'r245', 'r246', 'r249'
]

with open(requests_path, 'r', encoding='utf-8') as f:
    reqs_data = json.load(f)

with open(index_path, 'r', encoding='utf-8') as f:
    index_data = json.load(f)

req_map = {r['id']: r for r in reqs_data['requests']}

print(f"{'ID':<6} {'Name':<40} {'Use':<10} {'Status':<12}")
print("-" * 70)
for rid in round2_ids:
    r = req_map[rid]
    print(f"{rid:<6} {r['name']:<40} {r.get('use'):<10} {r.get('status'):<12}")
