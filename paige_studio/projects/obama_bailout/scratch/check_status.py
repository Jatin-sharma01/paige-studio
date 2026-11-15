import json

with open('paige_studio/projects/obama_bailout/assets/requests.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

reqs = data.get('requests', [])
downloaded = [r for r in reqs if r.get('status') == 'downloaded']
pending = [r for r in reqs if r.get('status') == 'pending']
not_attempted = [r for r in pending if not r.get('note')]
attempted_pending = [r for r in pending if r.get('note')]

print(f"Total: {len(reqs)}")
print(f"Downloaded: {len(downloaded)}")
print(f"Pending with note: {len(attempted_pending)}")
print(f"Pending unattempted: {len(not_attempted)}")

print("\n--- Remaining unattempted requests ---")
for r in not_attempted:
    desc = r.get('shows') or r.get('description') or r.get('notes') or ''
    print(f"{r['id']}: {r.get('name')} (ch {r.get('chapter')}) - {str(desc)[:70]}...")

print("\n--- Attempted pending requests ---")
for r in attempted_pending:
    print(f"{r['id']}: {r.get('note')}")
