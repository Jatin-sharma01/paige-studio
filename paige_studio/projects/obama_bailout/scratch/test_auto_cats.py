from search_candidates import get_json
import urllib.parse

def search_categories(q):
    params = {'action': 'query', 'format': 'json', 'list': 'search', 'srnamespace': 14, 'srsearch': q}
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    d = get_json(url)
    return [p['title'] for p in d.get('query', {}).get('search', [])]

for c in search_categories("General Motors factory"):
    print("Cat:", c)
for c in search_categories("Chrysler plant"):
    print("Cat:", c)

