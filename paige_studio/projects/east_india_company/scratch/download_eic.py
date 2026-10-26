"""Asset search and downloader for paige_studio/projects/east_india_company.
Follows ANTIGRAVITY_ASSETS.md, AGENT.md, and RULES.md section 3.
"""
import argparse
import json
import os
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')

STUDIO_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(STUDIO_ROOT))
sys.path.insert(0, str(STUDIO_ROOT / 'agents' / 'downloader'))
sys.path.insert(0, str(STUDIO_ROOT / 'agents' / 'shared'))

import fetch
import assets_index

PROJECT = "east_india_company"
PROJ_DIR = STUDIO_ROOT / "projects" / PROJECT
REQUESTS_FILE = PROJ_DIR / "assets" / "requests.json"
INDEX_FILE = PROJ_DIR / "assets" / "index.json"
UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-Workflow)'

def strip_accents(text: str) -> str:
    return ''.join(c for c in unicodedata.normalize('NFD', text) if unicodedata.category(c) != 'Mn')

def clean_query(q: str) -> str:
    q = re.sub(r'[\'\"«»(),]', ' ', q)
    return ' '.join(q.split())

def is_valid_format_for_kind(title: str, kind: str) -> bool:
    t = title.lower()
    if kind == 'image':
        if not any(t.endswith(ext) for ext in ('.jpg', '.jpeg', '.png', '.tif', '.tiff', '.webp')):
            return False
        if any(t.endswith(ext) for ext in ('.svg', '.ogg', '.mp3', '.pdf', '.djvu', '.webm')):
            return False
    elif kind == 'document':
        if not any(t.endswith(ext) for ext in ('.jpg', '.jpeg', '.png', '.tif', '.tiff', '.webp', '.pdf', '.djvu')):
            return False
        if any(t.endswith(ext) for ext in ('.svg', '.ogg', '.mp3', '.webm')):
            return False
    elif kind == 'map':
        if not any(t.endswith(ext) for ext in ('.jpg', '.jpeg', '.png', '.tif', '.tiff', '.webp', '.svg')):
            return False
        if any(t.endswith(ext) for ext in ('.ogg', '.mp3', '.pdf', '.djvu', '.webm')):
            return False
    return True

def search_wikimedia_advanced(q: str, kind: str, limit: int = 15):
    params = {
        'action': 'query',
        'generator': 'search',
        'gsrsearch': q,
        'gsrnamespace': 6,
        'gsrlimit': limit,
        'prop': 'imageinfo',
        'iiprop': 'url|size|extmetadata',
        'format': 'json'
    }
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode('utf-8'))
    except Exception as e:
        # print(f"    [Wikimedia API error for '{q}']: {e}")
        return []

    pages = data.get('query', {}).get('pages', {}).values()
    results = []
    for p in pages:
        title = p.get('title', '')
        if not is_valid_format_for_kind(title, kind):
            continue
        ii = (p.get('imageinfo') or [{}])[0]
        meta = ii.get('extmetadata', {})
        lic_text = meta.get('LicenseShortName', {}).get('value', '')
        lic = fetch.licence_of(lic_text)
        if not lic:
            continue
        
        w = ii.get('width', 0)
        h = ii.get('height', 0)
        desc_url = ii.get('descriptionurl', '')
        artist = fetch.strip_html(meta.get('Artist', {}).get('value', ''))
        obj_name = fetch.strip_html(meta.get('ObjectName', {}).get('value', ''))
        dt = fetch.strip_html(meta.get('DateTimeOriginal', {}).get('value', ''))[:40]
        desc = fetch.strip_html(meta.get('ImageDescription', {}).get('value', ''))[:200]

        results.append({
            'title': title,
            'page': desc_url,
            'url': ii.get('url'),
            'width': w,
            'height': h,
            'size': f"{w}x{h}",
            'licence': lic,
            'lic_text': lic_text,
            'artist': artist,
            'date': dt,
            'obj_name': obj_name,
            'desc': desc
        })
    return results

def score_candidate(cand: dict, req: dict) -> float:
    title = cand['title'].lower()
    title_clean = strip_accents(title)
    name = req['name'].lower()
    need = req['need'].lower()
    need_clean = strip_accents(need)
    
    # 1. Anti-pattern checks (coins, medals, tombstones, modern postcards, stamps, book covers)
    # unless explicitly requested in need/name
    bad_markers = ['medal', 'coin', 'plaque', 'tombstone', 'gravestone', 'postcard', 'stamp', 'book cover', 'monument aux morts']
    for bad in bad_markers:
        if bad in title_clean and bad not in need_clean and bad not in name:
            return -200.0

    # 2. Modern brand / modern logo check
    if 'the east india company' in title_clean and any(m in title_clean for m in ('logo', 'store', 'shop', 'tea brand', 'fine foods')):
        return -300.0

    # 3. Extract key terms from need and name
    combined = f"{name.replace('_', ' ')} {need}"
    words = re.findall(r'[a-zA-Z\u00C0-\u017F]{4,}', combined)
    stopwords = {
        'portrait', 'painting', 'circa', 'period', 'shown', 'whole', 'scan',
        'print', 'drawing', 'engraving', 'photo', 'view', 'where', 'held',
        'from', 'early', 'late', 'century', 'under', 'similar', 'after', 'with',
        'document', 'page', 'original', 'first', 'edition', 'about', 'most',
        'some', 'which', 'year', 'order', 'india', 'company', 'east', 'british'
    }
    keywords = set()
    for w in words:
        wl = w.lower()
        if wl not in stopwords:
            keywords.add(strip_accents(wl))

    # Calculate keyword matches in candidate title + desc
    cand_text = f"{title_clean} {strip_accents(cand.get('obj_name', '').lower())} {strip_accents(cand.get('desc', '').lower())}"
    matches = sum(1 for kw in keywords if kw in cand_text)
    
    if len(keywords) > 0 and matches == 0:
        return -100.0

    score = matches * 30.0

    # Dimension scoring:
    w, h = cand['width'], cand['height']
    long_side = max(w, h)
    
    # Needs to be high res
    is_large_request = any(term in need for term in ('battle', 'large painting', 'panoramic', 'sheet', 'map of'))
    min_preferred = 2500 if is_large_request else 1600

    if long_side >= min_preferred:
        score += 40.0
    elif long_side >= 1600:
        score += 25.0
    elif long_side >= 1200:
        score += 10.0
    elif long_side < 800:
        score -= 50.0

    # Pixel count bonus (up to 20 pts)
    mp = (w * h) / 1000000.0
    score += min(mp * 2.0, 20.0)

    # License preference: public-domain / cc0 preferred slightly over cc-by
    if cand['licence'] in ('public-domain', 'cc0', 'us-government'):
        score += 10.0

    return score

def find_best_for_request(req: dict, extra_queries: list[str] = None):
    queries = list(req.get('search', []))
    if extra_queries:
        queries.extend(extra_queries)
    
    # Also add direct name or need keywords if queries are short
    clean_name = req['name'].replace('_', ' ')
    if clean_name not in queries:
        queries.append(clean_name)

    kind = req.get('use', 'image')
    seen_pages = set()
    candidates = []

    for q in queries:
        if not q.strip():
            continue
        cq = clean_query(q)
        results = search_wikimedia_advanced(cq, kind, limit=12)
        for r in results:
            page = r.get('page')
            if not page or page in seen_pages:
                continue
            seen_pages.add(page)
            s = score_candidate(r, req)
            if s > 0:
                r['score'] = s
                candidates.append(r)

    if not candidates:
        return None

    candidates.sort(key=lambda c: c['score'], reverse=True)
    return candidates[0]

def sync_requests():
    req_data = json.loads(REQUESTS_FILE.read_text(encoding='utf-8'))
    idx_data = json.loads(INDEX_FILE.read_text(encoding='utf-8'))
    indexed = {Path(a['file']).stem: a['file'] for a in idx_data.get('assets', [])}
    changed = False
    for r in req_data.get('requests', []):
        if r['name'] in indexed and r.get('status') != 'downloaded':
            r['status'] = 'downloaded'
            r['file'] = indexed[r['name']]
            changed = True
    if changed:
        REQUESTS_FILE.write_text(json.dumps(req_data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')

def download_request(req: dict, cand: dict):
    req_id = req['id']
    name = req['name']
    kind = req.get('use', 'image')
    
    # Build clean 'shows' line based on candidate object name or request need
    shows = cand.get('obj_name') or cand.get('title').replace('File:', '').rsplit('.', 1)[0].replace('_', ' ')
    if len(shows) < 15 or 'jpg' in shows.lower() or 'png' in shows.lower():
        shows = req['need']
    # Plain sentence
    shows = strip_accents(shows).strip()
    if not shows.endswith('.'):
        shows += '.'

    dest_subdir = fetch.KIND_DIRS.get(kind, 'images')
    existing = list((PROJ_DIR / 'assets' / dest_subdir).glob(f"{name}.*"))
    if existing:
        print(f"  [SKIPPED] File already exists: {existing[0].name}")
        sync_requests()
        return True

    print(f"  Downloading: {cand['title']} ({cand['size']}) | Score: {cand['score']:.1f} | {cand['licence']}")
    print(f"  Page: {cand['page']}")

    ns = argparse.Namespace(
        cmd='get',
        project=PROJECT,
        url=cand['page'],
        name=name,
        kind=kind,
        title=None,
        shows=shows,
        source=None,
        license=None,
        credit=None,
        request=req_id,
        by='downloader'
    )
    try:
        fetch.cmd_get(ns)
        return True
    except Exception as e:
        print(f"  [ERROR] fetch.cmd_get failed: {e}")
        return False

def run_scene(scene: str):
    sync_requests()
    req_data = json.loads(REQUESTS_FILE.read_text(encoding='utf-8'))
    reqs = [r for r in req_data['requests'] if (r.get('scene') == scene or scene == 'all') and r.get('status') == 'open']
    
    print(f"==================================================")
    print(f"Processing {len(reqs)} open requests for '{scene}'")
    print(f"==================================================")

    downloaded = 0
    failed = 0

    for i, req in enumerate(reqs, 1):
        print(f"\n[{i}/{len(reqs)}] {req['id']}: {req['name']} ({req.get('use')})")
        print(f"  Need: {req['need']}")
        cand = find_best_for_request(req)
        if not cand:
            print(f"  -> [NOT FOUND] No candidate met score threshold.")
            failed += 1
            continue
        
        ok = download_request(req, cand)
        if ok:
            downloaded += 1
        else:
            failed += 1
        time.sleep(0.5)

    sync_requests()
    print(f"\nCompleted '{scene}': {downloaded} downloaded, {failed} remaining/failed.")

def search_scene(scene: str):
    req_data = json.loads(REQUESTS_FILE.read_text(encoding='utf-8'))
    reqs = [r for r in req_data['requests'] if (r.get('scene') == scene or scene == 'all')]
    for req in reqs:
        print(f"\n[{req['id']}] {req['name']} ({req.get('status')})")
        print(f"  Need: {req['need']}")
        print(f"  Search: {req.get('search')}")
        cand = find_best_for_request(req)
        if cand:
            print(f"  Best: {cand['title']} ({cand['size']}) Score={cand['score']:.1f} Lic={cand['licence']}")
            print(f"        {cand['page']}")
        else:
            print("  No candidate found.")

def main():
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest='action', required=True)
    
    s_p = sub.add_parser('search')
    s_p.add_argument('scene')

    r_p = sub.add_parser('run')
    r_p.add_argument('scene')

    m_p = sub.add_parser('manual')
    m_p.add_argument('req_id')
    m_p.add_argument('url')
    m_p.add_argument('--shows', default=None)
    m_p.add_argument('--kind', default=None)

    args = parser.parse_args()
    if args.action == 'search':
        search_scene(args.scene)
    elif args.action == 'run':
        run_scene(args.scene)
    elif args.action == 'manual':
        req_data = json.loads(REQUESTS_FILE.read_text(encoding='utf-8'))
        match = next((r for r in req_data['requests'] if r['id'] == args.req_id), None)
        if not match:
            print(f"Request {args.req_id} not found.")
            return
        cand = {
            'title': 'Manual selection',
            'page': args.url,
            'size': 'manual',
            'score': 999.0,
            'licence': 'pd',
            'obj_name': args.shows or match['need']
        }
        if args.kind:
            match['use'] = args.kind
        download_request(match, cand)

if __name__ == '__main__':
    main()
