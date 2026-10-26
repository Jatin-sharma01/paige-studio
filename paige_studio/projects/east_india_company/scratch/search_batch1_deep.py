import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

def search_commons(query, limit=10):
    q_enc = urllib.parse.quote(query)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={q_enc}&srnamespace=6&format=json&srlimit={limit}"
    req = urllib.request.Request(url, headers={'User-Agent': 'EICDocBot/1.0 (test@example.com)'})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            return [x['title'] for x in data.get('query', {}).get('search', [])]
    except Exception as e:
        print(f"Error '{query}': {e}")
        return []

# Search for EIC Rupee / Mohur coins
print("=== COIN SEARCH ===")
queries = [
    "East India Company silver rupee",
    "Rupee East India Company 1835",
    "Gold Mohur East India Company",
    "William IV East India Company Rupee",
    "Bengal Presidency rupee coin"
]
for q in queries:
    res = search_commons(q, 6)
    print(f"'{q}':")
    for t in res:
        print("  ", t)
    time.sleep(1.2)

# Search for Thomas Roe Jahangir
print("\n=== ROE JAHANGIR SEARCH ===")
queries = [
    "Sir Thomas Roe Ajmer",
    "Thomas Roe Jahangir painting",
    "Mural in St Stephen's Hall",
    "Edward Terry Voyage to East India Roe"
]
for q in queries:
    res = search_commons(q, 6)
    print(f"'{q}':")
    for t in res:
        print("  ", t)
    time.sleep(1.2)

# Search for Thomas Best
print("\n=== THOMAS BEST SEARCH ===")
queries = [
    "\"Thomas Best\" portrait",
    "Captain Thomas Best Swally",
    "Thomas Best navigator"
]
for q in queries:
    res = search_commons(q, 6)
    print(f"'{q}':")
    for t in res:
        print("  ", t)
    time.sleep(1.2)

# Search for Daniell Red Fort Delhi
print("\n=== RED FORT DELHI DANIELL SEARCH ===")
queries = [
    "Thomas Daniell Delhi palace",
    "Red Fort Delhi Daniell aquatint",
    "The Eastern Gate of the Jummah Musjid Delhi Daniell",
    "Lahore Gate Delhi 18"
]
for q in queries:
    res = search_commons(q, 6)
    print(f"'{q}':")
    for t in res:
        print("  ", t)
    time.sleep(1.2)
