import requests, json, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

def search_commons_files(query):
    print(f"=== Search: {query} ===")
    url = 'https://commons.wikimedia.org/w/api.php'
    params = {
        'action': 'query',
        'generator': 'search',
        'gsrsearch': f"{query} filetype:bitmap",
        'gsrlimit': 15,
        'prop': 'imageinfo',
        'iiprop': 'url|size|mime',
        'format': 'json'
    }
    r = requests.get(url, params=params, headers=headers)
    pages = r.json().get('query', {}).get('pages', {})
    for pid, p in pages.items():
        ii = p.get('imageinfo', [{}])[0]
        print(p.get('title'), f"{ii.get('width')}x{ii.get('height')}", ii.get('url'))

search_commons_files("proclamation 1858")
search_commons_files("proclamation Canning")
search_commons_files("Reading the Proclamation")
search_commons_files("Illustrated London News Allahabad 1858")
search_commons_files("Allahabad proclamation")
