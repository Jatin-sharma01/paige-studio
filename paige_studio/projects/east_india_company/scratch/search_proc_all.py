import requests, json, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

# Search Archive.org for Illustrated London News 1858-1859 with Allahabad Proclamation
def search_ia(query):
    url = "https://archive.org/advancedsearch.php"
    params = {
        'q': query,
        'fl[]': 'identifier,title,year',
        'rows': 5,
        'output': 'json'
    }
    r = requests.get(url, params=params, headers=headers)
    print(f"Query: {query}")
    for d in r.json().get('response', {}).get('docs', []):
        print(" ", d.get('identifier'), d.get('title'))

search_ia('"reading the proclamation" AND Allahabad')
search_ia('"Lord Canning" AND "proclamation" AND Allahabad')

# Let's also search Wikimedia Commons with specific terms
def search_commons(query):
    url = 'https://commons.wikimedia.org/w/api.php'
    params = {
        'action': 'query',
        'generator': 'search',
        'gsrsearch': query,
        'gsrnamespace': 6,
        'gsrlimit': 8,
        'prop': 'imageinfo',
        'iiprop': 'url|size|mime',
        'format': 'json'
    }
    r = requests.get(url, params=params, headers=headers)
    print(f"Commons search: {query}")
    pages = r.json().get('query', {}).get('pages', {})
    for pid, p in pages.items():
        ii = p.get('imageinfo', [{}])[0]
        print(" ", p.get('title'), f"{ii.get('width')}x{ii.get('height')}", ii.get('url'))

search_commons('Allahabad 1858')
search_commons('Canning Allahabad')
search_commons('Queen Victoria 1858 proclamation')
search_commons('Queen Victoria proclamation India')
