import requests, json, time, sys

sys.stdout.reconfigure(encoding='utf-8')

headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

def search_commons(query):
    print(f"--- Search: {query} ---")
    url = 'https://commons.wikimedia.org/w/api.php'
    params = {
        'action': 'query',
        'generator': 'search',
        'gsrsearch': query,
        'gsrlimit': 8,
        'prop': 'imageinfo',
        'iiprop': 'url|size|mime',
        'format': 'json'
    }
    r = requests.get(url, params=params, headers=headers)
    pages = r.json().get('query', {}).get('pages', {})
    for pid, p in pages.items():
        ii = p.get('imageinfo', [{}])[0]
        print(p.get('title'), f"{ii.get('width')}x{ii.get('height')}", ii.get('url'))
    time.sleep(1)

search_commons('Queen Victoria Proclamation 1858 Allahabad')
search_commons('Proclamation Queen Victoria India 1858')
search_commons('Lord Canning reading proclamation Allahabad')
search_commons('East India Company dissolution 1874')
search_commons('East India Stock Dividend Redemption Act')
