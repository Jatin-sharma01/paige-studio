import json

results = json.load(open('projects/midterms_2026_at_stake/scratch/search_results.json', encoding='utf-8'))
print(f"Total entries in search_results: {len(results)}")

no_candidates = []
few_candidates = []
good_candidates = []

for req_id, data in results.items():
    cands = data['candidates']
    if not cands:
        no_candidates.append(req_id)
    elif len(cands) < 2:
        few_candidates.append((req_id, data['name'], len(cands)))
    else:
        good_candidates.append(req_id)

print(f"Good candidates (>=2): {len(good_candidates)}")
print(f"Few candidates (<2): {few_candidates}")
print(f"No candidates (0): {no_candidates}")
