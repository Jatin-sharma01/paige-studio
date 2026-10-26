"""Search helper for Wikimedia Commons assets."""
import json
import sys
import urllib.parse
import urllib.request

UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-workflow)'

def search(query: str, limit: int = 15):
    params = {
        'action': 'query',
        'generator': 'search',
        'gsrsearch': query,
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
        print(f"Error: {e}")
        return []

    pages = data.get('query', {}).get('pages', {}).values()
    results = []
    for p in pages:
        title = p.get('title', '')
        t_low = title.lower()
        if any(t_low.endswith(ext) for ext in ('.pdf', '.djvu', '.svg', '.ogg', '.mp3', '.webm', '.ogv')):
            continue
        ii = (p.get('imageinfo') or [{}])[0]
        meta = ii.get('extmetadata', {})
        results.append({
            'title': title,
            'width': ii.get('width', 0),
            'height': ii.get('height', 0),
            'url': ii.get('url'),
            'desc_url': ii.get('descriptionurl'),
            'license': meta.get('LicenseShortName', {}).get('value', ''),
            'artist': meta.get('Artist', {}).get('value', '')[:60],
            'date': meta.get('DateTimeOriginal', {}).get('value', '')[:30]
        })
    results.sort(key=lambda r: (r['width'] or 0) * (r['height'] or 0), reverse=True)
    return results

if __name__ == '__main__':
    q = ' '.join(sys.argv[1:]) if len(sys.argv) > 1 else 'Napoleon'
    res = search(q)
    print(f"Results for '{q}': {len(res)}")
    for i, r in enumerate(res, 1):
        print(f"{i:2}. {r['title']} ({r['width']}x{r['height']}) | {r['license']} | {r['artist']} | {r['desc_url']}")
