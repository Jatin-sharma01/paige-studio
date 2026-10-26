import json
from pathlib import Path

p = Path("projects/east_india_company/assets/requests.json")
data = json.loads(p.read_text(encoding="utf-8"))
reqs = [r for r in data["requests"] if r.get("status") == "open" and r.get("note", "").startswith("REPLACE:")]

print(f"Total remaining open REPLACE requests: {len(reqs)}\n")
for r in reqs:
    print(f"[{r['id']}] {r['name']} (Chapter: {r.get('chapter', 'N/A')})")
    print(f"  Note: {r.get('note')}\n")
