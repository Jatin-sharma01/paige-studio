import json
from pathlib import Path

reqs_file = Path("paige_studio/projects/obama_bailout/assets/requests.json")
data = json.loads(reqs_file.read_text(encoding="utf-8"))
for r in data["requests"]:
    print(f"{r['id']} | ch:{r.get('chapter')} | {r['name']} | {r.get('use')} | {r['need']}")

