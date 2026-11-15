import json

with open("paige_studio/projects/obama_bailout/scratch/search_14_results.json", "r", encoding="utf-8") as f:
    data = json.load(f)

for k, v in data.items():
    print(f"[{k}]: {len(v)} results")
    for item in v:
        title = item.get("title")
        info = item.get("info", {})
        print(f"   {title} | {info.get('width')}x{info.get('height')} | {info.get('license')} | {info.get('date')}")

