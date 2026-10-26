import json
items = json.load(open('projects/east_india_company/scratch/replace_items.json', encoding='utf-8'))
print(f"Total REPLACE items: {len(items)}")
for i, it in enumerate(items):
    print(f"{i+1:2d}. {it['id']:<5} {it['scene']:<8} {it['name']}")
