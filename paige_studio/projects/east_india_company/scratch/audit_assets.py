import json
from pathlib import Path
from PIL import Image

STUDIO_ROOT = Path(__file__).resolve().parents[3]
PROJ_DIR = STUDIO_ROOT / 'projects' / 'east_india_company'
INDEX_FILE = PROJ_DIR / 'assets' / 'index.json'
REQUESTS_FILE = PROJ_DIR / 'assets' / 'requests.json'

def main():
    data = json.loads(INDEX_FILE.read_text(encoding='utf-8'))
    assets = [a for a in data.get('assets', []) if not a['file'].startswith('assets/textures')]
    print(f"Total downloaded assets in index: {len(assets)}")
    
    under_1600 = []
    under_2500_large = []
    
    for a in assets:
        p = PROJ_DIR / a['file']
        if not p.exists():
            print(f"MISSING: {a['file']}")
            continue
        try:
            im = Image.open(p)
            w, h = im.size
            long_side = max(w, h)
            lic = a.get('license', 'unknown')
            print(f"{a['file']:<50} {w}x{h:<8} ({lic})")
            if long_side < 1600:
                under_1600.append((a['file'], w, h))
        except Exception as e:
            print(f"ERROR opening {a['file']}: {e}")

    req_data = json.loads(REQUESTS_FILE.read_text(encoding='utf-8'))
    reqs = req_data.get('requests', [])
    downloaded = sum(1 for r in reqs if r.get('status') == 'downloaded')
    print(f"\nRequests downloaded: {downloaded} / {len(reqs)}")
    if under_1600:
        print(f"WARNING: {len(under_1600)} files under 1600px:")
        for f, w, h in under_1600:
            print(f"  {f}: {w}x{h}")
    else:
        print("All downloaded assets meet or exceed 1600px quality bar!")

if __name__ == '__main__':
    main()
