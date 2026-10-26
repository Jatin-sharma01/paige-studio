import json
from pathlib import Path

PROJ_DIR = Path("paige_studio/projects/napoleon_life")
REQUESTS_FILE = PROJ_DIR / "assets" / "requests.json"
INDEX_FILE = PROJ_DIR / "assets" / "index.json"

req_data = json.loads(REQUESTS_FILE.read_text(encoding='utf-8'))
idx_data = json.loads(INDEX_FILE.read_text(encoding='utf-8'))

# Clean index.json: remove entries where the file does not exist on disk
clean_assets = []
removed_stale = 0
for a in idx_data.get('assets', []):
    fpath = PROJ_DIR / a['file']
    if fpath.exists():
        clean_assets.append(a)
    else:
        print(f"Removing stale index entry: {a['file']}")
        removed_stale += 1

idx_data['assets'] = clean_assets
INDEX_FILE.write_text(json.dumps(idx_data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print(f"Cleaned {removed_stale} stale entries from index.json.")

# Update requests.json so that each request's 'file' points to the existing file on disk
indexed_by_stem = {Path(a['file']).stem: a['file'] for a in clean_assets}
updated_reqs = 0
for r in req_data.get('requests', []):
    name = r['name']
    if name in indexed_by_stem:
        correct_file = indexed_by_stem[name]
        if r.get('file') != correct_file:
            print(f"Updating request {r['id']} ({name}): {r.get('file')} -> {correct_file}")
            r['file'] = correct_file
            updated_reqs += 1
        r['status'] = 'downloaded'

REQUESTS_FILE.write_text(json.dumps(req_data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print(f"Updated {updated_reqs} requests in requests.json.")
