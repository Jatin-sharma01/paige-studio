"""Download one archival asset for a Movie 101 shot and log its licence.

Standard library only. Every successful download appends a row to the
episode's assets/license_log.csv: shot,file,source_page,licence,author,note

  python fetch_asset.py commons-search "assignat 1790"
  python fetch_asset.py commons "FRA-A39-Domaines Nationaux-100 livres (1790).jpg" --shot 010 --out assets/documents/shot_010.jpg
  python fetch_asset.py archive-list <ITEM_ID>
  python fetch_asset.py archive <ITEM_ID> --shot 002 --out assets/footage/shot_002.mp4
  python fetch_asset.py destockd-search "paris crowd 1890s"
  python fetch_asset.py destockd "paris crowd 1890s" --pick 0 --shot 002 --out assets/footage/shot_002_cand1.mp4

Licence gate: public domain and CC0 download freely. CC BY / CC BY-SA need
--allow-attribution (the author is logged for the credits). Anything else, or a
licence the source does not state, needs --unverified and is logged as UNVERIFIED.
"""
import argparse
import csv
import json
import os
import re
import sys
import urllib.parse
import urllib.request

UA = 'Movie101DocumentaryAssetBot/1.0 (educational documentary research; python-urllib)'
# commons.wikimedia.org is reset on the owner's network; en.wikipedia.org shares the
# same media repository. Search tries api.wikimedia.org first, then the Commons hosts.
WIKI_API = 'https://en.wikipedia.org/w/api.php'
COMMONS_SEARCH_APIS = ['https://commons.m.wikimedia.org/w/api.php', 'https://commons.wikimedia.org/w/api.php']

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')


def get_json(url, params=None):
    if params:
        url += '?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def download(url, out):
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    tmp = out + '.part'
    with urllib.request.urlopen(req, timeout=120) as r, open(tmp, 'wb') as f:
        total = int(r.headers.get('Content-Length') or 0)
        got = 0
        while True:
            chunk = r.read(1 << 20)
            if not chunk:
                break
            f.write(chunk)
            got += len(chunk)
            if total:
                print(f'  {got / total:6.1%}  {got >> 20} MB', end='\r')
    os.replace(tmp, out)
    print(f'  saved {out} ({os.path.getsize(out) >> 10} KB)')


def strip_html(s):
    s = re.sub(r'<[^>]+>', '', str(s if s is not None else ''))
    s = re.sub(r'date QS:.*', '', s)  # Commons dates carry raw Wikidata markup after the readable date
    return re.sub(r'\s+', ' ', s).strip()


def classify(licence):
    """Return 'free', 'attribution' or 'unknown' for a licence string."""
    l = (licence or '').lower()
    if any(k in l for k in ('public domain', 'pd-', 'pdm', 'cc0', 'no known copyright', 'publicdomain')):
        return 'free'
    if re.search(r'cc[ -]?by(?![ -]?nc)(?![ -]?nd)', l) or 'creativecommons.org/licenses/by/' in l \
            or 'creativecommons.org/licenses/by-sa/' in l:
        return 'attribution'
    return 'unknown'


def gate(licence, args):
    kind = classify(licence)
    if kind == 'free':
        return licence
    if kind == 'attribution' and args.allow_attribution:
        return licence
    if args.unverified:
        return f'UNVERIFIED ({licence or "not stated"})'
    sys.exit(f'Refused: licence is "{licence or "not stated"}". '
             f'Use --allow-attribution for CC BY / BY-SA, or --unverified to download for review only.')


def log_row(out, shot, source_page, licence, author, note):
    out_abs = os.path.abspath(out)
    parts = out_abs.replace('\\', '/').split('/')
    assets = '/'.join(parts[:parts.index('assets') + 1]) if 'assets' in parts else os.path.dirname(out_abs)
    log = os.path.normpath(os.path.join(assets, 'license_log.csv'))
    new = not os.path.exists(log)
    with open(log, 'a', newline='', encoding='utf-8') as f:
        w = csv.writer(f)
        if new:
            w.writerow(['shot', 'file', 'source_page', 'licence', 'author', 'note'])
        w.writerow([shot, os.path.relpath(out_abs, os.path.dirname(assets)).replace('\\', '/'),
                    source_page, licence, author, note])
    print(f'  logged in {log}')


# ---------- Wikimedia Commons (through the en.wikipedia gateway) ----------

def commons_info(title, width):
    title = title if title.lower().startswith('file:') else 'File:' + title
    data = get_json(WIKI_API, {'action': 'query', 'format': 'json', 'formatversion': 2, 'titles': title,
                               'prop': 'imageinfo', 'iiprop': 'url|extmetadata|mime|size',
                               'iiurlwidth': width})
    page = data['query']['pages'][0]
    if 'imageinfo' not in page:
        sys.exit(f'Not found: {title}')
    ii = page['imageinfo'][0]
    md = {k: strip_html(v.get('value')) for k, v in ii.get('extmetadata', {}).items()}
    return title, ii, md


def commons_search_titles(query, limit):
    """File: titles matching a query, trying each route the owner's network may allow."""
    try:
        data = get_json('https://api.wikimedia.org/core/v1/commons/search/page', {'q': query, 'limit': limit * 2})
        titles = [p['title'] for p in data.get('pages', []) if p['title'].startswith('File:')]
        if titles:
            return titles[:limit]
    except Exception as e:
        print(f'  api.wikimedia.org failed: {e}')
    for api in COMMONS_SEARCH_APIS:
        try:
            data = get_json(api, {'action': 'query', 'format': 'json', 'formatversion': 2, 'list': 'search',
                                  'srsearch': query, 'srnamespace': 6, 'srlimit': limit})
            return [p['title'] for p in data['query']['search']]
        except Exception as e:
            print(f'  {api} failed: {e}')
    sys.exit('Commons search unreachable. Search in a browser and pass exact File: names to "commons".')


def cmd_commons_search(args):
    titles = commons_search_titles(args.query, args.limit)
    if not titles:
        sys.exit('No files found.')
    # Licence, size and date come through the en.wikipedia gateway, 50 titles per request.
    data = get_json(WIKI_API, {'action': 'query', 'format': 'json', 'formatversion': 2, 'titles': '|'.join(titles),
                               'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size|mime'})
    pages = {p['title']: p for p in data['query']['pages']}
    for t in titles:
        ii = (pages.get(t, {}).get('imageinfo') or [{}])[0]
        md = {k: strip_html(v.get('value')) for k, v in ii.get('extmetadata', {}).items()}
        print(f"{t}\n    {ii.get('width')}x{ii.get('height')} {ii.get('mime')} | "
              f"{md.get('LicenseShortName', '?')} | date: {md.get('DateTimeOriginal', '?')[:60]} | "
              f"by: {md.get('Artist', '?')[:60]}")


def cmd_commons(args):
    title, ii, md = commons_info(args.title, args.width)
    licence = md.get('LicenseShortName') or md.get('License') or ''
    licence = gate(licence, args)
    url = ii['url'] if args.original or not ii.get('thumburl') else ii['thumburl']
    print(f"{title}: {ii.get('width')}x{ii.get('height')} | {licence} | date: {md.get('DateTimeOriginal', '?')}")
    if ii.get('width', 0) < 3000 and ii.get('mime', '').startswith('image/'):
        print('  note: original is under 3000 px wide')
    download(url, args.out)
    page = ii.get('descriptionurl') or 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote(title.replace(' ', '_'))
    note = '; '.join(x for x in [f"date: {md.get('DateTimeOriginal', '?')[:100]}", args.note] if x)
    log_row(args.out, args.shot, page, licence, md.get('Artist', ''), note)


# ---------- Internet Archive ----------

def archive_meta(item):
    data = get_json(f'https://archive.org/metadata/{urllib.parse.quote(item)}')
    if not data.get('metadata'):
        sys.exit(f'Not found: {item}')
    return data


def video_files(data):
    vids = [f for f in data['files'] if f['name'].lower().endswith(('.mp4', '.mpeg4', '.mov', '.webm', '.ogv', '.mkv'))]
    # Best picture first: largest frame height, then h.264 over older codecs, then file size.
    # The biggest file is often a low-resolution MPEG-4 Part 2 edit.
    def rank(f):
        h264 = 'h.264' in f.get('format', '').lower() or 'h264' in f.get('format', '').lower()
        return int(float(f.get('height') or 0)), h264, int(f.get('size') or 0)
    return sorted(vids, key=rank, reverse=True)


def cmd_archive_list(args):
    data = archive_meta(args.item)
    m = data['metadata']
    print(f"{m.get('title')} | date: {m.get('date', '?')} | licence: {m.get('licenseurl', 'not stated')} "
          f"| rights: {strip_html(str(m.get('rights', '')))[:100]}")
    for f in video_files(data):
        print(f"  {f['name']}  {f.get('width', '?')}x{f.get('height', '?')}  {int(f.get('size') or 0) >> 20} MB  "
              f"{f.get('format', '')}  {f.get('length', '')}s")


def cmd_archive(args):
    data = archive_meta(args.item)
    m = data['metadata']
    vids = video_files(data)
    if args.file:
        vids = [f for f in vids if f['name'] == args.file] or sys.exit(f'{args.file} not in item')
    if not vids:
        sys.exit('No video files in this item.')
    f = vids[0]
    licence = gate(m.get('licenseurl') or strip_html(str(m.get('rights', ''))), args)
    print(f"{m.get('title')} | date: {m.get('date', '?')} | {licence} | {f['name']}")
    download(f"https://archive.org/download/{urllib.parse.quote(args.item)}/{urllib.parse.quote(f['name'])}", args.out)
    creator = m.get('creator', '')
    creator = '; '.join(creator) if isinstance(creator, list) else creator
    note = '; '.join(x for x in [f"date: {m.get('date', '?')}", args.note] if x)
    log_row(args.out, args.shot, f'https://archive.org/details/{args.item}', licence, creator, note)


# ---------- Destockd ----------

def destockd_results(query):
    data = get_json('https://destockd.com/api/search', {'q': query, 'page': 1})
    return data.get('results', [])


def destockd_label(r):
    return ' '.join(str(r[k]) for k in ('film', 'shot', 'title', 'year') if r.get(k))


def cmd_destockd_search(args):
    for i, r in enumerate(destockd_results(args.query)[:args.limit]):
        print(f'[{i}] {destockd_label(r)}  ({r.get("color_type", "")})\n     {r.get("clip")}')


def cmd_destockd(args):
    res = destockd_results(args.query)
    if not res or args.pick >= len(res):
        sys.exit('No such result.')
    r = res[args.pick]
    stated = next((str(r[k]) for k in ('license', 'licence', 'rights') if r.get(k)), '')
    # Destockd's own label is never enough: log it as unverified until the original source is checked.
    licence = f'UNVERIFIED (Destockd says: {stated or "nothing"})'
    download(r['clip'], args.out)
    source = next((str(r[k]) for k in ('source', 'source_url', 'url', 'page') if r.get(k)), r['clip'])
    note = '; '.join(x for x in [f"Destockd label: {destockd_label(r)}",
                                 'CHECK period details and original source', args.note] if x)
    log_row(args.out, args.shot, source, licence, str(r.get('author', r.get('creator', ''))), note)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)

    def dl(p):
        p.add_argument('--shot', required=True)
        p.add_argument('--out', required=True)
        p.add_argument('--note', default='')
        p.add_argument('--allow-attribution', action='store_true')
        p.add_argument('--unverified', action='store_true')

    p = sub.add_parser('commons-search'); p.add_argument('query'); p.add_argument('--limit', type=int, default=10)
    p.set_defaults(fn=cmd_commons_search)
    p = sub.add_parser('commons'); p.add_argument('title'); p.add_argument('--width', type=int, default=3840)
    p.add_argument('--original', action='store_true'); dl(p); p.set_defaults(fn=cmd_commons)
    p = sub.add_parser('archive-list'); p.add_argument('item'); p.set_defaults(fn=cmd_archive_list)
    p = sub.add_parser('archive'); p.add_argument('item'); p.add_argument('--file'); dl(p); p.set_defaults(fn=cmd_archive)
    p = sub.add_parser('destockd-search'); p.add_argument('query'); p.add_argument('--limit', type=int, default=15)
    p.set_defaults(fn=cmd_destockd_search)
    p = sub.add_parser('destockd'); p.add_argument('query'); p.add_argument('--pick', type=int, default=0)
    dl(p); p.set_defaults(fn=cmd_destockd)

    args = ap.parse_args()
    args.fn(args)


if __name__ == '__main__':
    main()
