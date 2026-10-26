import json
from pathlib import Path

p = Path(r'projects/east_india_company/assets/requests.json')
data = json.loads(p.read_text(encoding='utf-8'))
for r in data['requests']:
    num = int(r['id'][1:])
    if 230 <= num <= 251:
        print(f"{r['id']}: name={r['name']}")
        print(f"   need={r.get('need','')}")
        print(f"   search={r.get('search',[])}")
        print(f"   status={r.get('status','')}")
        print()
