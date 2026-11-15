import json
import urllib.parse
import urllib.request
from search_candidates import get_json

def search_categories(q):
    params = {
        'action': 'query', 'format': 'json', 'list': 'search',
        'srnamespace': 14, 'srsearch': q
    }
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    d = get_json(url)
    return [p['title'] for p in d.get('query', {}).get('search', [])]

for c in search_categories("Obama victory speech Grant Park"):
    print("Cat:", c)
for c in search_categories("Barack Obama election night 2008"):
    print("Cat:", c)

