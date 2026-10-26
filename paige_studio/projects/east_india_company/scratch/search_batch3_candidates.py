import urllib.request
import urllib.parse
import json
import time

time.sleep(1)
USER_AGENT = 'EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)'

def search_commons(query):
    q_enc = urllib.parse.quote(query)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={q_enc}&srnamespace=6&srlimit=8&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            return [x['title'] for x in data.get('query', {}).get('search', [])]
    except Exception as e:
        print(f"Error {query}: {e}")
        return []

print("=== Search r127: gold mohur ===")
for t in search_commons("Gold mohur East India Company"):
    print(" ", t)
for t in search_commons("Shah Alam gold mohur"):
    print(" ", t)

print("\n=== Search r139: Patna 1760s ===")
for t in search_commons("Patna Ganges Daniell"):
    print(" ", t)
for t in search_commons("Mir Qasim Patna"):
    print(" ", t)

print("\n=== Search r146: Diwani Farman ===")
for t in search_commons("Diwani Farman 1765"):
    print(" ", t)
for t in search_commons("Treaty of Allahabad 1765"):
    print(" ", t)
