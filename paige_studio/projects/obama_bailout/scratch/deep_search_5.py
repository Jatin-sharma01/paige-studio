import json
import urllib.parse
import urllib.request
import time

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) PaigeStudio/1.0 (antigravity; research bot)'}

def search_commons(query, limit=15):
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(query)}&srnamespace=6&format=json&srlimit={limit}"
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode())
            return data.get('query', {}).get('search', [])
    except Exception as e:
        print(f"Error searching commons for '{query}': {e}")
        return []

def search_loc(query):
    url = f"https://www.loc.gov/photos/?q={urllib.parse.quote(query)}&fo=json"
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode())
            return data.get('results', [])
    except Exception as e:
        print(f"Error searching LOC for '{query}': {e}")
        return []

queries_commons = [
    # r012
    "NYSE trading floor 2008",
    "New York Stock Exchange floor September 2008",
    "Wall Street trading floor 2008",
    # r025
    "Jeremiah Wright Trinity United Church",
    "Jeremiah Wright portrait",
    "Rev Jeremiah Wright",
    # r051
    "McCain suspends campaign",
    "McCain press conference September 2008",
    "John McCain September 24 2008",
    # r074
    "Lake Jackson Ecopassage",
    "turtle tunnel Florida",
    "wildlife underpass Florida US 27",
    "Lake Jackson turtle underpass",
    # r086
    "Jesse Jackson Grant Park 2008",
    "Jesse Jackson weeping election night",
    "Jesse Jackson tears Grant Park",
    "Oprah Winfrey Grant Park 2008",
    "Oprah election night 2008"
]

print("=== COMMONS SEARCH ===")
for q in queries_commons:
    hits = search_commons(q, limit=5)
    print(f"\nQuery: {q} ({len(hits)} hits)")
    for h in hits:
        print(f"  - {h['title']}")
    time.sleep(1.0)

