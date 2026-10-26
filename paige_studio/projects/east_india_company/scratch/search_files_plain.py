import requests, json, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

def search_commons_plain(query):
    print(f"=== Search: {query} ===")
    url = 'https://commons.wikimedia.org/w/api.php'
    params = {
        'action': 'query',
        'generator': 'search',
        'gsrsearch': query,
        'gsrnamespace': 6, # File namespace
        'gsrlimit': 10,
        'prop': 'imageinfo',
        'iiprop': 'url|size|mime',
        'format': 'json'
    }
    r = requests.get(url, params=params, headers=headers)
    pages = r.json().get('query', {}).get('pages', {})
    for pid, p in pages.items():
        ii = p.get('imageinfo', [{}])[0]
        print(p.get('title'), f"{ii.get('width')}x{ii.get('height')}", ii.get('url'))

search_commons_plain("Proclamation Queen Victoria 1858")
search_commons_plain("Allahabad Proclamation 1858")
search_commons_plain("Canning Proclamation")
search_commons_plain("East India Company dissolution")
