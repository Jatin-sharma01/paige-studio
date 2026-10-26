import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

USER_AGENT = "AntigravityEICBot/1.0 (https://github.com/user/MS-paint-Video-Workflow; contact@example.com)"

def call_api(url, retries=3):
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(req, timeout=15) as r:
                return json.loads(r.read().decode('utf-8'))
        except urllib.error.HTTPError as e:
            if e.code == 429:
                sleep_time = (attempt + 1) * 3
                print(f"Rate limited (429). Sleeping {sleep_time}s...", file=sys.stderr)
                time.sleep(sleep_time)
            else:
                print(f"HTTP error {e.code}: {e.reason}", file=sys.stderr)
                return None
        except Exception as e:
            print(f"Request error: {e}", file=sys.stderr)
            time.sleep(1)
    return None

def search_commons(query, limit=5):
    encoded = urllib.parse.quote(query)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={encoded}&srnamespace=6&srlimit={limit}&format=json"
    data = call_api(url)
    time.sleep(0.6)
    if not data:
        return []
    return [hit['title'] for hit in data.get('query', {}).get('search', [])]

def get_image_info(title):
    encoded = urllib.parse.quote(title)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={encoded}&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
    data = call_api(url)
    time.sleep(0.6)
    if not data:
        return None
    pages = data.get('query', {}).get('pages', {})
    for _, page in pages.items():
        ii = page.get('imageinfo', [{}])[0]
        url = ii.get('url', '')
        w = ii.get('width', 0)
        h = ii.get('height', 0)
        meta = ii.get('extmetadata', {})
        lic = meta.get('LicenseShortName', {}).get('value', 'unknown')
        cats = meta.get('Categories', {}).get('value', '')
        desc = meta.get('ObjectName', {}).get('value', '')
        return {'url': url, 'width': w, 'height': h, 'license': lic, 'title': title, 'desc': desc}
    return None

if __name__ == '__main__':
    query = sys.argv[1] if len(sys.argv) > 1 else "Palampore"
    print(f"Searching for: {query}")
    titles = search_commons(query, limit=5)
    for t in titles:
        info = get_image_info(t)
        if info:
            print(f"  {info['title']} ({info['width']}x{info['height']}) [{info['license']}]")
            print(f"    URL: {info['url']}")
