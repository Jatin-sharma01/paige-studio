import json
import os
import sys
from pathlib import Path
from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')

PROJ_DIR = Path("paige_studio/projects/napoleon_life")
REQUESTS_FILE = PROJ_DIR / "assets" / "requests.json"
INDEX_FILE = PROJ_DIR / "assets" / "index.json"

req_data = json.loads(REQUESTS_FILE.read_text(encoding='utf-8'))
requests = req_data.get('requests', [])
total_reqs = len(requests)

idx_data = json.loads(INDEX_FILE.read_text(encoding='utf-8'))
indexed_assets = {a['file']: a for a in idx_data.get('assets', [])}

print("=" * 60)
print(f"FULL ASSET AUDIT FOR NAPOLEON DOCUMENTARY")
print(f"Total Requests: {total_reqs}")
print(f"Total Indexed Assets: {len(indexed_assets)}")
print("=" * 60)

open_reqs = [r for r in requests if r.get('status') != 'downloaded']
print(f"Open / Un-downloaded Requests: {len(open_reqs)}")
if open_reqs:
    for r in open_reqs:
        print(f"  MISSING: {r['id']} {r['scene']} {r['name']}")

missing_files = []
pdf_files = []
small_files = []
tiny_dimensions = []
license_issues = []

ALLOWED_LICENSES = {'public-domain', 'cc0', 'us-government', 'no-known-restrictions', 'cc-by', 'cc-by-sa'}

for r in requests:
    fpath_str = r.get('file')
    if not fpath_str:
        missing_files.append((r['id'], r['name'], "No file path in request"))
        continue
    fpath = PROJ_DIR / fpath_str
    if not fpath.exists():
        missing_files.append((r['id'], r['name'], f"File not found on disk: {fpath}"))
        continue
    
    sz = fpath.stat().st_size
    if sz < 1000:
        small_files.append((r['id'], r['name'], fpath_str, sz))
    
    if fpath.suffix.lower() == '.pdf':
        pdf_files.append((r['id'], r['name'], fpath_str, sz))
    
    # Check dimensions for images
    if fpath.suffix.lower() in ['.jpg', '.jpeg', '.png', '.webp', '.tif']:
        try:
            with Image.open(fpath) as img:
                w, h = img.size
                if w < 500 or h < 500:
                    tiny_dimensions.append((r['id'], r['name'], f"{w}x{h}"))
        except Exception as e:
            pass

    # Check license in index.json
    idx_entry = indexed_assets.get(fpath_str)
    if idx_entry:
        lic = idx_entry.get('license', '').lower()
        if not any(lic.startswith(al) for al in ALLOWED_LICENSES):
            license_issues.append((r['id'], r['name'], lic))

print(f"Missing files on disk: {len(missing_files)}")
print(f"Suspicious PDF files: {len(pdf_files)}")
print(f"Files under 1KB: {len(small_files)}")
print(f"Images with dimension < 500px: {len(tiny_dimensions)}")
print(f"License issues: {len(license_issues)}")

# Chapter breakdown
print("\n" + "=" * 60)
print("CHAPTER BY CHAPTER SUMMARY:")
chapters = {}
for r in requests:
    sc = r.get('scene', 'other')
    chapters.setdefault(sc, {'total': 0, 'downloaded': 0})
    chapters[sc]['total'] += 1
    if r.get('status') == 'downloaded':
        chapters[sc]['downloaded'] += 1

for sc in sorted(chapters.keys()):
    tot = chapters[sc]['total']
    dl = chapters[sc]['downloaded']
    pct = (dl / tot) * 100
    print(f"  {sc:<10}: {dl:3d} / {tot:3d} ({pct:5.1f}%)")

print("=" * 60)
