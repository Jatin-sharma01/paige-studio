"""Batch asset downloader for paige_studio/projects/napoleon_life.
Follows AGENT.md, RULES.md section 3, and ANTIGRAVITY_ASSETS.md.
"""
import argparse
import json
import os
import re
import sys
import time
import unicodedata
import urllib.parse
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')

STUDIO_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(STUDIO_ROOT))
sys.path.insert(0, str(STUDIO_ROOT / 'agents' / 'downloader'))
sys.path.insert(0, str(STUDIO_ROOT / 'agents' / 'shared'))

import fetch
import assets_index

PROJECT = "napoleon_life"
PROJ_DIR = STUDIO_ROOT / "projects" / PROJECT
REQUESTS_FILE = PROJ_DIR / "assets" / "requests.json"
INDEX_FILE = PROJ_DIR / "assets" / "index.json"

def strip_accents(text: str) -> str:
    return ''.join(c for c in unicodedata.normalize('NFD', text) if unicodedata.category(c) != 'Mn')

def clean_query(q: str) -> str:
    q = re.sub(r'[\'\"«»(),]', ' ', q)
    return ' '.join(q.split())

def parse_size(size_str: str) -> tuple[int, int]:
    if not size_str or 'x' not in size_str:
        return (0, 0)
    try:
        parts = size_str.split('x')
        return (int(parts[0]), int(parts[1]))
    except Exception:
        return (0, 0)

def is_valid_file_for_kind(title: str, kind: str) -> bool:
    t = title.lower()
    if kind == 'image':
        if not any(t.endswith(ext) for ext in ('.jpg', '.jpeg', '.png', '.tif', '.tiff', '.webp')):
            return False
        if any(t.endswith(ext) for ext in ('.svg', '.ogg', '.mp3', '.pdf', '.djvu')):
            return False
    elif kind == 'document':
        if not any(t.endswith(ext) for ext in ('.jpg', '.jpeg', '.png', '.tif', '.tiff', '.pdf', '.djvu')):
            return False
    elif kind == 'map':
        if not any(t.endswith(ext) for ext in ('.jpg', '.jpeg', '.png', '.tif', '.tiff', '.svg')):
            return False
    return True

def extract_core_keywords(need: str, name: str) -> list[str]:
    # Extract distinct proper nouns, significant historical words (4+ chars)
    combined = f"{name.replace('_', ' ')} {need}"
    words = re.findall(r'[a-zA-Z\u00C0-\u017F]{4,}', combined)
    stopwords = {
        'portrait', 'painting', 'circa', 'french', 'period', 'shown', 'whole',
        'scan', 'print', 'drawing', 'engraving', 'tableau', 'gravure', 'photo',
        'view', 'where', 'held', 'from', 'early', 'late', 'century', 'under',
        'similar', 'after', 'with', 'document', 'page', 'original', 'first',
        'edition', 'about', 'most', 'some', 'which', 'year', 'order'
    }
    kws = set()
    for w in words:
        wl = w.lower()
        if wl not in stopwords:
            kws.add(wl)
            kws.add(strip_accents(wl))
    return list(kws)

def score_candidate(title: str, need: str, name: str, width: int, height: int) -> float:
    t_clean = strip_accents(title.lower())
    core_kws = extract_core_keywords(need, name)
    
    matches = sum(1 for kw in core_kws if kw in t_clean)
    if matches == 0 and len(core_kws) > 0:
        # If none of the subject's core keywords appear in the title, reject!
        return -100.0
    
    relevance_score = matches * 25.0
    
    # Pixel score bonus up to 20
    pixel_score = min((width * height) / 1000000.0, 20.0)
    
    # Penalize irrelevant or spam words
    bad_markers = ('monument aux morts', 'plaque', 'panoramio', 'postcard', 'carte postale', 'tombeau', 'hotel de ville')
    if any(bad in t_clean for bad in bad_markers) and not any(bad in need.lower() for bad in bad_markers):
        relevance_score -= 50.0

    return relevance_score + pixel_score

def find_best_candidate(queries: list[str], kind: str, need: str, name: str):
    seen_pages = set()
    candidates = []

    # Generate query variants (original + stripped accents)
    all_queries = []
    for q in queries:
        all_queries.append(q)
        q_noacc = strip_accents(q)
        if q_noacc != q:
            all_queries.append(q_noacc)

    for q in all_queries:
        cq = clean_query(q)
        if not cq:
            continue
        try:
            results = list(fetch.search_wikimedia(cq, kind, limit=12))
        except Exception as e:
            print(f"    [Search Error for '{cq}']: {e}", flush=True)
            continue

        for r in results:
            page = r.get('page')
            if not page or page in seen_pages:
                continue
            seen_pages.add(page)

            title = r.get('title', '')
            if not is_valid_file_for_kind(title, kind):
                continue

            lic_info = r.get('licence', '')
            if 'NOT ALLOWED' in lic_info or 'CHECK' in lic_info:
                continue

            w, h = parse_size(r.get('size', ''))
            score = score_candidate(title, need, name, w, h)
            if score < 10.0:
                continue

            candidates.append({
                'title': title,
                'page': page,
                'size': r.get('size'),
                'width': w,
                'height': h,
                'score': score,
                'licence': lic_info,
                'date': r.get('date', '')
            })

        if candidates:
            candidates.sort(key=lambda c: c['score'], reverse=True)
            return candidates[0]

    return None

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

def process_chapter(chapter_scene: str):
    sync_requests()
    data = json.loads(REQUESTS_FILE.read_text(encoding='utf-8'))
    reqs = data.get('requests', [])

    target_reqs = [r for r in reqs if (r.get('scene') == chapter_scene or chapter_scene == 'all') and r.get('status') == 'open']
    print(f"\n=======================================================")
    print(f"Processing {len(target_reqs)} open requests for {chapter_scene}...")
    print(f"=======================================================", flush=True)

    downloaded_count = 0
    failed_count = 0

    for i, req in enumerate(target_reqs, 1):
        req_id = req['id']
        name = req['name']
        need = req['need']
        use_kind = req.get('use', 'image')
        search_queries = req.get('search', [])

        print(f"\n[{i}/{len(target_reqs)}] {req_id}: {name}", flush=True)
        print(f"  Need: {need}", flush=True)
        print(f"  Queries: {search_queries}", flush=True)

        dest_subdir = fetch.KIND_DIRS.get(use_kind, 'other')
        existing = list((PROJ_DIR / 'assets' / dest_subdir).glob(f"{name}.*"))
        if existing:
            print(f"  [SKIPPED] File already exists: {existing[0].name}", flush=True)
            sync_requests()
            downloaded_count += 1
            continue

        best = find_best_candidate(search_queries, use_kind, need, name)
        if not best:
            print(f"  [NOT FOUND] No strictly verified candidate found for {name}.", flush=True)
            failed_count += 1
            continue

        print(f"  Selected: {best['title']} ({best['size']}) | Score: {best['score']:.1f} | {best['licence']}", flush=True)
        print(f"  Downloading from {best['page']}...", flush=True)

        shows = req.get('need', name.replace('_', ' '))
        ns = argparse.Namespace(
            cmd='get',
            project=PROJECT,
            url=best['page'],
            name=name,
            kind=use_kind,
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
            downloaded_count += 1
            print(f"  -> SUCCESS ({downloaded_count} downloaded in this run)", flush=True)
        except Exception as e:
            print(f"  -> ERROR during get: {e}", flush=True)
            failed_count += 1

        time.sleep(0.5)

    sync_requests()
    print(f"\nFinished {chapter_scene}: {downloaded_count} downloaded, {failed_count} failed/skipped.", flush=True)
    return downloaded_count, failed_count

if __name__ == '__main__':
    target = sys.argv[1] if len(sys.argv) > 1 else 'all'
    process_chapter(target)
