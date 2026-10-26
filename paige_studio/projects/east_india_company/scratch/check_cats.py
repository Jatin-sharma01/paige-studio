import urllib.parse
import urllib.request
import json

UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-workflow)'

def get_category_files(cat_name):
    params = {
        'action': 'query',
        'list': 'categorymembers',
        'cmtitle': f'Category:{cat_name}',
        'cmtype': 'file|subcat',
        'cmlimit': 50,
        'format': 'json'
    }
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    d = json.loads(urllib.request.urlopen(req, timeout=30).read().decode('utf-8'))
    for item in d.get('query', {}).get('categorymembers', []):
        print(f"  [{item['ns']}] {item['title']}")

print("Category:Coats of arms of the East India Company:")
get_category_files("Coats of arms of the East India Company")
print("\nCategory:East India Company:")
get_category_files("East India Company")
