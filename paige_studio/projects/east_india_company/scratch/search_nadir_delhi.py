import urllib.request
import urllib.parse
import json

USER_AGENT = 'EastIndiaCompanyDocProject/1.0 (contact: user@example.com)'

def search_commons(query):
    q_enc = urllib.parse.quote(query)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={q_enc}&srnamespace=6&srlimit=15&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            return [x['title'] for x in data.get('query', {}).get('search', [])]
    except Exception as e:
        print(f"Error {query}: {e}")
        return []

print("Search Nadir Shah Delhi:")
for t in search_commons("Nadir Shah Delhi"):
    print(" ", t)

print("\nSearch Nader Shah Muhammad Shah:")
for t in search_commons("Nader Shah Muhammad Shah"):
    print(" ", t)
