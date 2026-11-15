import json
from pathlib import Path

reqs_file = Path("paige_studio/projects/obama_bailout/assets/requests.json")
data = json.loads(reqs_file.read_text(encoding="utf-8"))
for r in data["requests"]:
    print(f"=== {r['id']} ({r['name']}) ===")
    print(f"Chapter: {r.get('chapter')} | Use: {r.get('use')}")
    print(f"Need: {r.get('need')}")
    print(f"Search: {r.get('search')}")
    print(f"Why: {r.get('why')}")
    print(f"File: {r.get('file')}")
    print()

