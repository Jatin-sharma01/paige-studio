import json

with open("paige_studio/projects/obama_bailout/assets/requests.json", "r", encoding="utf-8") as f:
    data = json.load(f)
reqs = data.get("requests", [])
downloaded = [r for r in reqs if r.get("status") == "downloaded"]
pending = [r for r in reqs if r.get("status") == "pending"]

with open("paige_studio/projects/obama_bailout/assets/index.json", "r", encoding="utf-8") as f:
    idx = json.load(f)
idx_map = {a.get("file"): a for a in idx.get("assets", [])}

print(f"Total: {len(reqs)} | Downloaded: {len(downloaded)} | Pending: {len(pending)}")
print("\n--- DOWNLOADED ITEMS ---")
for r in downloaded:
    f_path = r.get("file")
    entry = idx_map.get(f_path, {})
    note = r.get("note", "")
    print(f"[{r.get('id')}] {r.get('name')} | {entry.get('license')} | {entry.get('file')}")
    if note:
        print(f"     Note: {note}")

print("\n--- PENDING ITEMS ---")
for r in pending:
    note = r.get("note", "No note")
    print(f"[{r.get('id')}] {r.get('name')}: {note}")

