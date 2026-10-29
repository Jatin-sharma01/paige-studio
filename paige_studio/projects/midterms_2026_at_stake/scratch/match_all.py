import json

results = json.load(open('projects/midterms_2026_at_stake/scratch/search_results.json', encoding='utf-8'))
requests_data = json.load(open('projects/midterms_2026_at_stake/assets/requests.json', encoding='utf-8'))['requests']

with open('projects/midterms_2026_at_stake/scratch/candidates_summary.txt', 'w', encoding='utf-8') as out:
    for r in requests_data:
        rid = r['id']
        name = r['name']
        need = r['need']
        use = r.get('use')
        search_entry = results.get(rid, {})
        cands = search_entry.get('candidates', [])
        out.write(f"\n[{rid}] {name} ({use}): {need}\n")
        if not cands:
            out.write("  NO CANDIDATES\n")
        else:
            for idx, c in enumerate(cands[:5]):
                w = c.get('width', 0)
                h = c.get('height', 0)
                lic = c.get('licence', '')
                title = c.get('title', '')
                date = c.get('date', '')
                page = c.get('page', '')
                out.write(f"  ({idx+1}) {title} | {w}x{h} | {lic} | {date} | {page}\n")

print("Written candidates_summary.txt in UTF-8")
