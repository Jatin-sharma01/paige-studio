import json
from pathlib import Path

reqs_path = Path("projects/east_india_company/assets/requests.json")
with open(reqs_path, "r", encoding="utf-8") as f:
    data = json.load(f)
reqs = {r["id"]: r for r in data["requests"]}

for rid in ["r127", "r132", "r135", "r139", "r146"]:
    r = reqs[rid]
    print(f"=== {rid}: {r.get('name')} ===")
    for k, v in r.items():
        if k not in ["id", "name"]:
            print(f"  {k}: {v}")
    print()
