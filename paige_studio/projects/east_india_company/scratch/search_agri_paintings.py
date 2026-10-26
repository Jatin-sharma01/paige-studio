import urllib.request
import urllib.parse
import json

USER_AGENT = 'EastIndiaCompanyDocProject/1.0 (contact: user@example.com)'

def search_commons(query):
    q_enc = urllib.parse.quote(query)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={q_enc}&srnamespace=6&srlimit=10&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            return [x['title'] for x in data.get('query', {}).get('search', [])]
    except Exception as e:
        print(f"Error {query}: {e}")
        return []

queries = [
    "Husking and winnowing rice in Bengal Wellcome",
    "Company School ploughing",
    "Company School Bengal farming",
    "Bengal agriculture painting",
    "Solvyns agriculture",
    "Daniell Bengal paddy",
    "Walters village life ploughing",
    "Indian ploughing bullocks painting"
]

for q in queries:
    print(f"--- Query: {q} ---")
    for t in search_commons(q):
        print(" ", t)
