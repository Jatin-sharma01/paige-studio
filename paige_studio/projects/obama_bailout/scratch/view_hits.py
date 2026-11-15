import json

with open("paige_studio/projects/obama_bailout/scratch/audit_search_results.json", "r", encoding="utf-8") as f:
    data = json.load(f)

for k, v in data.items():
    hits = v.get("commons", [])
    print(f"[{k}] {v['name']}:")
    print(f"   Need: {v['need']}")
    print(f"   Hits: {hits}")

