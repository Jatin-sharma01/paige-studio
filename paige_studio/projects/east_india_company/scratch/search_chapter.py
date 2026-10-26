import json
import urllib.parse
import urllib.request
import sys

sys.stdout.reconfigure(encoding='utf-8')
UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-workflow)'

def search_query(q, limit=4):
    query = f"{q} filetype:bitmap"
    params = {
        'action': 'query', 'generator': 'search', 'gsrsearch': query, 'gsrnamespace': 6, 'gsrlimit': limit,
        'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata', 'format': 'json'
    }
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    try:
        d = json.loads(urllib.request.urlopen(req, timeout=30).read().decode('utf-8'))
    except Exception as e:
        print(f"  Error: {e}")
        return
    pages = d.get('query', {}).get('pages', {}).values()
    if not pages:
        print("  No results found.")
        return
    for p in pages:
        ii = (p.get('imageinfo') or [{}])[0]
        meta = ii.get('extmetadata', {})
        w = ii.get('width', 0)
        h = ii.get('height', 0)
        lic = meta.get('LicenseShortName', {}).get('value', '')
        desc_url = ii.get('descriptionurl', '')
        print(f"  {p['title']} ({w}x{h}) | {lic}")
        print(f"    {desc_url}")

def main():
    scene = sys.argv[1] if len(sys.argv) > 1 else 'ch01'
    data = json.load(open('projects/east_india_company/assets/requests.json', encoding='utf-8'))
    reqs = [r for r in data['requests'] if r['scene'] == scene and r.get('status') == 'open']
    print(f"Searching for {len(reqs)} open requests in {scene}:")
    for r in reqs:
        print(f"\n==========================================")
        print(f"[{r['id']}] {r['name']}")
        print(f"Need: {r['need']}")
        for q in r.get('search', []):
            print(f"--- Query: '{q}' ---")
            search_query(q)

if __name__ == '__main__':
    main()
