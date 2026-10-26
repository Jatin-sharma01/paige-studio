import json, sys

sys.stdout.reconfigure(encoding='utf-8')

with open('projects/east_india_company/assets/requests.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

replace_reqs = [r for r in d['requests'] if r.get('note', '').startswith('REPLACE:')]

print(f"Total REPLACE requests found: {len(replace_reqs)}")

downloaded = [r for r in replace_reqs if r.get('status') == 'downloaded']
open_reqs = [r for r in replace_reqs if r.get('status') == 'open']
other_status = [r for r in replace_reqs if r.get('status') not in ['downloaded', 'open']]

print(f"Downloaded ({len(downloaded)}):")
for r in downloaded:
    print(f"  {r['id']}: {r['name']} ({r['chapter']})")

print(f"\nOpen ({len(open_reqs)}):")
for r in open_reqs:
    print(f"  {r['id']}: {r['name']} ({r['chapter']})")
    print(f"    note: {r.get('note')}")

if other_status:
    print(f"\nOther ({len(other_status)}):")
    for r in other_status:
        print(f"  {r['id']}: {r['name']} status={r.get('status')}")
