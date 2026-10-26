import json
import urllib.request
import urllib.parse
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-workflow)'

def get_page_images(title, lang='en'):
    url = f"https://{lang}.wikipedia.org/w/api.php?action=query&titles={urllib.parse.quote(title)}&prop=images&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode('utf-8'))
    pages = data.get('query', {}).get('pages', {})
    for p in pages.values():
        for img in p.get('images', []):
            print(f"  {img['title']}")

print("=== Karl Mack von Leiberich ===")
get_page_images('Karl Mack von Leiberich', 'de')
get_page_images('Karl Mack von Leiberich', 'en')

print("=== Battle of Austerlitz ===")
get_page_images('Battle of Austerlitz', 'en')
get_page_images('Bataille d\'Austerlitz', 'fr')

print("=== Marshal of the Empire ===")
get_page_images('Marshal of the Empire', 'en')
get_page_images('Maréchal d\'Empire', 'fr')
