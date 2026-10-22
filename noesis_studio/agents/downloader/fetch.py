"""Find and download public domain pictures, documents and clips, and log them.

Search (prints candidates with their licence; nothing is downloaded):

    python agents/downloader/fetch.py search wikimedia "Bank of England 1694 engraving"
    python agents/downloader/fetch.py search loc "South Sea Bubble"
    python agents/downloader/fetch.py search archive "gold standard newsreel" --type video
    python agents/downloader/fetch.py search nasa "earth at night"
    python agents/downloader/fetch.py search nara "federal reserve" (needs NARA_API_KEY)
    python agents/downloader/fetch.py search dvids "aircraft carrier" (needs DVIDS_API_KEY)

Get (downloads into projects/<project>/assets/ and logs it in assets/index.json):

    python agents/downloader/fetch.py get ep04 "https://commons.wikimedia.org/wiki/File:Bank_of_England_1694.jpg" --name bank_of_england_1694 --shows "The Bank of England's first home, 1694"
    python agents/downloader/fetch.py get ep04 "https://www.loc.gov/item/2004672301/" --name south_sea_cartoon
    python agents/downloader/fetch.py get ep04 "https://archive.org/details/<identifier>" --name crash_newsreel --kind video
    python agents/downloader/fetch.py get ep04 "https://images.nasa.gov/details/<nasa_id>" --name earth_night
    python agents/downloader/fetch.py get ep04 "https://destockd.com/.../clip.mp4" --name harbour --license public-domain --source "https://destockd.com/<the clip's page>"

For Wikimedia Commons, Library of Congress, archive.org and NASA pages, `get` reads the
licence, author and original file from the site itself. For any other link you must give
--license and --source (the page the file is on), and --credit when the licence needs one.
Every download is appended to agents/downloader/log.jsonl.

Only the Python standard library is used, so this runs anywhere. Read AGENT.md first.
"""
import argparse
import json
import mimetypes
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'shared'))
import assets_index  # noqa: E402

HERE = Path(__file__).resolve().parent
LOG = HERE / 'log.jsonl'
UA = 'NoesisStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-workflow)'
KIND_DIRS = {'image': 'images', 'document': 'documents', 'video': 'clips', 'map': 'maps', 'audio': 'audio'}
EXT_KIND = {
    '.jpg': 'image', '.jpeg': 'image', '.png': 'image', '.webp': 'image', '.gif': 'image', '.tif': 'image', '.tiff': 'image',
    '.mp4': 'video', '.webm': 'video', '.mov': 'video', '.m4v': 'video', '.ogv': 'video', '.mpeg': 'video', '.mpg': 'video',
    '.mp3': 'audio', '.wav': 'audio', '.ogg': 'audio', '.flac': 'audio', '.pdf': 'document',
}


# ---------- http ----------

def fetch(url: str, *, data: bytes | None = None, headers: dict | None = None, timeout: int = 60):
    req = urllib.request.Request(url, data=data, headers={'User-Agent': UA, **(headers or {})})
    return urllib.request.urlopen(req, timeout=timeout)


def get_json(url: str, headers: dict | None = None):
    with fetch(url, headers=headers) as r:
        return json.loads(r.read().decode('utf-8'))


def strip_html(s: str | None) -> str:
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', s or '')).strip()


# ---------- licences ----------

def licence_of(text: str) -> str | None:
    """Map a site's licence wording to one of ours, or None when it isn't allowed."""
    t = (text or '').lower()
    if not t:
        return None
    if 'cc0' in t or 'public domain dedication' in t:
        return 'cc0'
    if 'public domain' in t or t in {'pd', 'pdm', 'pd-old', 'pd-us'} or 'publicdomain/mark' in t:
        return 'public-domain'
    if 'no known restrictions' in t or 'no known copyright' in t:
        return 'no-known-restrictions'
    if re.search(r'\bcc[ -]by[ -]sa\b', t) or 'by-sa' in t:
        return 'cc-by-sa'
    if re.search(r'\bcc[ -]by\b', t) and not re.search(r'\b(nc|nd)\b', t):
        return 'cc-by'
    if 'work of the united states government' in t or 'pd-usgov' in t or 'us government' in t:
        return 'us-government'
    return None


# ---------- sources: search ----------

def search_wikimedia(q: str, kind: str, limit: int):
    ns = 6  # File:
    extra = {'video': ' filetype:video', 'image': ' filetype:bitmap', 'document': ' filetype:pdf|djvu'}.get(kind, '')
    params = {
        'action': 'query', 'format': 'json', 'generator': 'search', 'gsrnamespace': ns, 'gsrlimit': limit,
        'gsrsearch': q + extra, 'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata|mime',
    }
    d = get_json('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params))
    for p in sorted(d.get('query', {}).get('pages', {}).values(), key=lambda p: p.get('index', 0)):
        ii = (p.get('imageinfo') or [{}])[0]
        meta = ii.get('extmetadata', {})
        lic_text = meta.get('LicenseShortName', {}).get('value', '')
        yield {
            'title': p['title'],
            'page': ii.get('descriptionurl'),
            'size': f"{ii.get('width')}x{ii.get('height')}",
            'licence': f"{lic_text} -> {licence_of(lic_text) or 'NOT ALLOWED'}",
            'date': strip_html(meta.get('DateTimeOriginal', {}).get('value'))[:40],
        }


def search_loc(q: str, kind: str, limit: int):
    fa = {'image': 'online-format:image', 'video': 'online-format:video', 'document': 'online-format:pdf'}.get(kind)
    params = {'q': q, 'fo': 'json', 'c': limit, **({'fa': fa} if fa else {})}
    d = get_json('https://www.loc.gov/search/?' + urllib.parse.urlencode(params))
    for r in d.get('results', [])[:limit]:
        rights = ' '.join(r.get('rights_advisory') or []) if isinstance(r.get('rights_advisory'), list) else str(r.get('rights_advisory') or '')
        yield {
            'title': strip_html(r.get('title'))[:100],
            'page': r.get('id') or r.get('url'),
            'date': r.get('date'),
            'licence': f"{rights[:60] or '[read the item page]'} -> {licence_of(rights) or 'CHECK'}",
        }


def search_archive(q: str, kind: str, limit: int):
    mt = {'image': 'image', 'video': 'movies', 'audio': 'audio', 'document': 'texts'}.get(kind)
    query = q + (f' AND mediatype:({mt})' if mt else '')
    params = [('q', query), ('rows', limit), ('output', 'json')] + [('fl[]', f) for f in ('identifier', 'title', 'date', 'mediatype', 'licenseurl', 'rights')]
    d = get_json('https://archive.org/advancedsearch.php?' + urllib.parse.urlencode(params))
    for r in d.get('response', {}).get('docs', []):
        lic = r.get('licenseurl') or r.get('rights') or ''
        lic = lic if isinstance(lic, str) else ' '.join(lic)
        yield {
            'title': str(r.get('title'))[:100],
            'page': f"https://archive.org/details/{r['identifier']}",
            'date': r.get('date', '')[:10],
            'type': r.get('mediatype'),
            'licence': f"{lic[:60] or '[none stated: CHECK]'} -> {licence_of(lic) or 'CHECK'}",
        }


def search_nasa(q: str, kind: str, limit: int):
    mt = {'video': 'video', 'audio': 'audio'}.get(kind, 'image')
    d = get_json('https://images-api.nasa.gov/search?' + urllib.parse.urlencode({'q': q, 'media_type': mt, 'page_size': limit}))
    for it in d.get('collection', {}).get('items', [])[:limit]:
        meta = (it.get('data') or [{}])[0]
        yield {
            'title': meta.get('title', '')[:100],
            'page': f"https://images.nasa.gov/details/{meta.get('nasa_id')}",
            'date': meta.get('date_created', '')[:10],
            'licence': 'NASA media, generally not copyrighted -> us-government (check the page for third-party credit)',
        }


def search_nara(q: str, kind: str, limit: int):
    key = os.environ.get('NARA_API_KEY')
    if not key:
        raise SystemExit('NARA search needs an API key (free, from catalog.archives.gov). Set NARA_API_KEY, or search catalog.archives.gov in the browser and `get` the file link.')
    d = get_json('https://catalog.archives.gov/api/v2/records/search?' + urllib.parse.urlencode({'q': q, 'rows': limit}), headers={'x-api-key': key})
    for h in d.get('body', {}).get('hits', {}).get('hits', [])[:limit]:
        rec = h.get('_source', {}).get('record', {})
        yield {
            'title': str(rec.get('title'))[:100],
            'page': f"https://catalog.archives.gov/id/{rec.get('naId')}",
            'licence': 'NARA holdings are mostly public domain -> CHECK the record\'s use restrictions',
        }


def search_dvids(q: str, kind: str, limit: int):
    key = os.environ.get('DVIDS_API_KEY')
    if not key:
        raise SystemExit('DVIDS search needs an API key (free, from dvidshub.net). Set DVIDS_API_KEY, or search dvidshub.net in the browser and `get` the file link.')
    t = {'video': 'video', 'image': 'image'}.get(kind, 'image')
    d = get_json('https://api.dvidshub.net/search?' + urllib.parse.urlencode({'q': q, 'type': t, 'max_results': limit, 'api_key': key}))
    for r in d.get('results', [])[:limit]:
        yield {
            'title': str(r.get('title'))[:100],
            'page': r.get('url'),
            'date': str(r.get('date', ''))[:10],
            'licence': 'US military media, public domain unless marked -> us-government (CHECK the page)',
        }


SEARCH = {'wikimedia': search_wikimedia, 'loc': search_loc, 'archive': search_archive, 'nasa': search_nasa, 'nara': search_nara, 'dvids': search_dvids}


# ---------- sources: resolve a page to a file + licence ----------

def resolve_wikimedia(url: str) -> dict:
    title = urllib.parse.unquote(url.split('/wiki/', 1)[1]).replace('_', ' ')
    params = {'action': 'query', 'format': 'json', 'titles': title, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size'}
    d = get_json('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params))
    page = next(iter(d['query']['pages'].values()))
    if 'imageinfo' not in page:
        raise SystemExit(f'Wikimedia has no file called "{title}".')
    ii = page['imageinfo'][0]
    meta = ii.get('extmetadata', {})
    lic_text = meta.get('LicenseShortName', {}).get('value', '')
    artist = strip_html(meta.get('Artist', {}).get('value'))
    lic = licence_of(lic_text)
    return {
        'url': ii['url'],
        'source': ii.get('descriptionurl', url),
        'title': strip_html(meta.get('ObjectName', {}).get('value')) or title,
        'license': lic,
        'license_text': lic_text,
        'credit': f'{artist or "Unknown author"} / Wikimedia Commons, {lic_text}' if lic in ('cc-by', 'cc-by-sa') else '',
        'author': artist,
        'date': strip_html(meta.get('DateTimeOriginal', {}).get('value')),
    }


def resolve_loc(url: str) -> dict:
    d = get_json(url.split('?')[0].rstrip('/') + '/?fo=json')
    item = d.get('item', {})
    rights = item.get('rights_advisory') or d.get('rights_advisory') or ''
    rights = ' '.join(rights) if isinstance(rights, list) else str(rights)
    # the largest image LOC offers
    files = [f for group in d.get('resources', [{}])[0].get('files', []) for f in group] if d.get('resources') else []
    images = [f for f in files if str(f.get('mimetype', '')).startswith('image/') and f.get('url')]
    best = max(images, key=lambda f: (f.get('width') or 0) * (f.get('height') or 0), default=None)
    if not best:
        raise SystemExit('Could not find a downloadable image on that LOC item. Open it in the browser and `get` the file link with --license and --source.')
    return {
        'url': best['url'],
        'source': url,
        'title': strip_html(item.get('title')) or 'Library of Congress item',
        'license': licence_of(rights),
        'license_text': rights,
        'credit': 'Library of Congress',
        'date': item.get('date'),
    }


def resolve_archive(url: str, kind: str | None) -> dict:
    ident = url.split('/details/', 1)[1].split('/')[0]
    d = get_json(f'https://archive.org/metadata/{ident}')
    meta = d.get('metadata', {})
    want = {'video': ('.mp4', '.ogv', '.mpeg', '.mpg'), 'image': ('.jpg', '.jpeg', '.png', '.tif'), 'document': ('.pdf',), 'audio': ('.mp3', '.ogg', '.flac')}
    exts = want.get(kind or '', tuple(e for v in want.values() for e in v))
    files = [f for f in d.get('files', []) if f.get('name', '').lower().endswith(exts) and f.get('source') in ('original', 'derivative')]
    # prefer h.264 mp4 for clips, else the biggest file
    files.sort(key=lambda f: ('h.264' not in str(f.get('format', '')).lower(), -int(f.get('size') or 0)))
    if not files:
        raise SystemExit(f'No {kind or "media"} file found in archive.org item {ident}.')
    lic_text = meta.get('licenseurl') or meta.get('rights') or ''
    lic_text = lic_text if isinstance(lic_text, str) else ' '.join(lic_text)
    return {
        'url': f"https://archive.org/download/{ident}/{urllib.parse.quote(files[0]['name'])}",
        'source': f'https://archive.org/details/{ident}',
        'title': meta.get('title') if isinstance(meta.get('title'), str) else ident,
        'license': licence_of(lic_text),
        'license_text': lic_text or '(no licence stated on archive.org)',
        'credit': 'Internet Archive',
        'date': meta.get('date'),
    }


def resolve_nasa(url: str) -> dict:
    nasa_id = url.rstrip('/').split('/')[-1]
    files = [i['href'] for i in get_json(f'https://images-api.nasa.gov/asset/{urllib.parse.quote(nasa_id)}')['collection']['items']]
    pick = next((f for f in files if '~orig' in f), None) or next((f for f in files if '~large' in f), None) or files[0]
    meta = get_json('https://images-api.nasa.gov/search?' + urllib.parse.urlencode({'nasa_id': nasa_id}))['collection']['items'][0]['data'][0]
    return {
        'url': pick.replace('http://', 'https://'),
        'source': url,
        'title': meta.get('title', nasa_id),
        'license': 'us-government',
        'license_text': 'NASA media (not copyrighted unless noted)',
        'credit': 'NASA',
        'date': meta.get('date_created', '')[:10],
    }


def resolve(url: str, kind: str | None) -> dict | None:
    host = urllib.parse.urlparse(url).netloc
    if 'commons.wikimedia.org' in host and '/wiki/' in url:
        return resolve_wikimedia(url)
    if host.endswith('loc.gov') and '/item/' in url:
        return resolve_loc(url)
    if host.endswith('archive.org') and '/details/' in url:
        return resolve_archive(url, kind)
    if host in ('images.nasa.gov',) and '/details/' in url:
        return resolve_nasa(url)
    return None


# ---------- get ----------

def sniff(head: bytes) -> str | None:
    if head.startswith(b'\xff\xd8'):
        return '.jpg'
    if head.startswith(b'\x89PNG'):
        return '.png'
    if head[:4] == b'RIFF' and head[8:12] == b'WEBP':
        return '.webp'
    if head.startswith((b'GIF87a', b'GIF89a')):
        return '.gif'
    if head.startswith(b'%PDF'):
        return '.pdf'
    if head[4:8] == b'ftyp':
        return '.mp4'
    if head.startswith(b'\x1a\x45\xdf\xa3'):
        return '.webm'
    if head.startswith((b'ID3', b'\xff\xfb')):
        return '.mp3'
    if head.startswith((b'II*\x00', b'MM\x00*')):
        return '.tif'
    if head.lstrip().lower().startswith((b'<!doctype html', b'<html')):
        return 'html'
    return None


def download(url: str, dest_dir: Path, name: str) -> Path:
    with fetch(url, timeout=300) as r:
        head = r.read(64)
        ext = sniff(head)
        if ext == 'html':
            raise SystemExit(f'{url} is a web page, not a file. Find the direct link to the file (or use the page URL with a supported site).')
        if not ext:
            ext = Path(urllib.parse.urlparse(url).path).suffix.lower() or mimetypes.guess_extension(r.headers.get_content_type() or '') or '.bin'
        dest_dir.mkdir(parents=True, exist_ok=True)
        out = dest_dir / f'{name}{ext}'
        if out.exists():
            raise SystemExit(f'{out} already exists. Pick another --name, or delete it first if you mean to replace it.')
        size = len(head)
        with open(out, 'wb') as f:
            f.write(head)
            while chunk := r.read(1 << 20):
                f.write(chunk)
                size += len(chunk)
                print(f'\r  {size / 1e6:.1f} MB', end='', file=sys.stderr)
        print(file=sys.stderr)
    return out


def tif_to_jpg(p: Path) -> Path:
    """Browsers can't show TIFF; convert archive scans to a high-quality JPEG."""
    try:
        from PIL import Image
    except ImportError:
        print('Pillow is not installed, so the TIFF stays a TIFF (pip install pillow). The video needs JPG or PNG.', file=sys.stderr)
        return p
    out = p.with_suffix('.jpg')
    Image.open(p).convert('RGB').save(out, quality=93)
    p.rename(p.with_name('_original_' + p.name))
    return out


def cmd_get(a) -> None:
    proj = assets_index.project_dir(a.project)
    info = resolve(a.url, a.kind) or {'url': a.url, 'source': a.source, 'title': a.title, 'license': None, 'credit': '', 'license_text': ''}
    lic = a.license or info.get('license')
    if not lic:
        raise SystemExit(
            f'Could not tell the licence ({info.get("license_text") or "none stated"}). '
            'Read the source page. If it is public domain or CC0/CC BY/CC BY-SA, run again with --license; otherwise do not use the file.'
        )
    source = a.source or info.get('source')
    if not source:
        raise SystemExit('Give --source: the page the file is on, so anyone can check it later.')
    name = assets_index.slug(a.name)
    ext_kind = EXT_KIND.get(Path(urllib.parse.urlparse(info['url']).path).suffix.lower())
    kind = a.kind or ext_kind or 'image'
    path = download(info['url'], proj / 'assets' / KIND_DIRS.get(kind, 'other'), name)
    if path.suffix in ('.tif', '.tiff'):
        path = tif_to_jpg(path)
    if kind == 'video' and EXT_KIND.get(path.suffix) != 'video':
        raise SystemExit(f'Asked for a video but got {path.name}. Check the link.')
    rel = path.relative_to(proj).as_posix()
    entry = {
        'file': rel,
        'kind': kind,
        'title': a.title or info.get('title') or name,
        'shows': a.shows or '',
        'source': source,
        'url': info['url'],
        'license': lic,
        'license_text': info.get('license_text', ''),
        'credit': a.credit if a.credit is not None else info.get('credit', ''),
        'date_of_work': info.get('date') or '',
        'by': a.by,
    }
    assets_index.add(a.project, entry)
    with open(LOG, 'a', encoding='utf-8') as f:
        f.write(json.dumps({'at': datetime.now(timezone.utc).isoformat(timespec='seconds'), 'project': a.project, **entry}, ensure_ascii=False) + '\n')
    print(f'Saved {rel} ({lic}). Logged in assets/index.json.')
    if a.request:
        req_path = proj / 'assets' / 'requests.json'
        data = json.loads(req_path.read_text(encoding='utf-8')) if req_path.exists() else {'requests': []}
        for r in data['requests']:
            if r['id'] == a.request:
                r['status'] = 'downloaded'
                r['file'] = rel
        req_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
        print(f'Marked request {a.request} as downloaded.')


def cmd_search(a) -> None:
    fn = SEARCH.get(a.source)
    if not fn:
        raise SystemExit(f'Unknown source "{a.source}". Use one of: {", ".join(SEARCH)}. destockd.com has no search API: browse it, then `get` the file link.')
    n = 0
    for n, r in enumerate(fn(a.query, a.type, a.limit), 1):
        print(f'{n:2}. {r.get("title")}')
        for k in ('page', 'date', 'size', 'type', 'licence'):
            if r.get(k):
                print(f'      {k}: {r[k]}')
    if not n:
        print('Nothing found. Try other words: the name used at the time, the place, the year.')


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('search', help='list candidates from one source')
    s.add_argument('source', help=', '.join(SEARCH))
    s.add_argument('query')
    s.add_argument('--type', choices=['image', 'video', 'document', 'audio'], default=None)
    s.add_argument('--limit', type=int, default=10)
    g = sub.add_parser('get', help='download one file into a project and log it')
    g.add_argument('project')
    g.add_argument('url', help='a Wikimedia/LOC/archive.org/NASA page, or a direct file link')
    g.add_argument('--name', required=True, help='file name without extension, e.g. bank_of_england_1694')
    g.add_argument('--kind', choices=['image', 'document', 'video', 'map', 'audio'])
    g.add_argument('--title')
    g.add_argument('--shows', help='what it shows, in plain words (agents choose by this)')
    g.add_argument('--source', help='the page the file is on (needed for direct links)')
    g.add_argument('--license', choices=sorted(assets_index.OK_LICENSES))
    g.add_argument('--credit', help='credit line; required for cc-by and cc-by-sa')
    g.add_argument('--request', help='the asset request this answers, e.g. r3')
    g.add_argument('--by', default='downloader', help='who downloaded it (agent name)')
    a = ap.parse_args()
    try:
        cmd_search(a) if a.cmd == 'search' else cmd_get(a)
    except urllib.error.HTTPError as e:
        raise SystemExit(f'The site answered {e.code} {e.reason} for {e.url}.')
    except urllib.error.URLError as e:
        raise SystemExit(f'Could not reach the site: {e.reason}. Check the internet connection or proxy.')


if __name__ == '__main__':
    main()
