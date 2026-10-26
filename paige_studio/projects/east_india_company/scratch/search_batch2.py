import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

USER_AGENT = 'EastIndiaCompanyDocProject/1.0 (contact: user@example.com)'

def search_commons(query, limit=5):
    q_enc = urllib.parse.quote(query)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={q_enc}&srnamespace=6&format=json&srlimit={limit}"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            return [x['title'] for x in data.get('query', {}).get('search', [])]
    except Exception as e:
        print(f"Error searching '{query}': {e}")
        return []

queries = {
    'r091_nadir_shah': [
        "Nadir Shah Delhi 1739",
        "Nadir Shah massacre Delhi",
        "Nadir Shah sack of Delhi",
        "Battle of Karnal 1739"
    ],
    'r096_rice_fields': [
        "Bengal paddy fields painting",
        "Bengal rice cultivation painting",
        "Paddy fields Bengal Daniell",
        "Company School Bengal farming"
    ],
    'r098_siraj_ud_daulah': [
        "Siraj ud-Daulah portrait",
        "Nawab Siraj-ud-daula painting",
        "Siraj-ud-Daulah miniature",
        "Siraj ud Daula Victoria Memorial"
    ],
    'r107_holwell': [
        "Holwell genuine narrative Black Hole 1758",
        "Holwell Black Hole 1758 title",
        "John Zephaniah Holwell Black Hole"
    ],
    'r108_drake': [
        "Roger Drake Governor Calcutta",
        "Roger Drake East India Company",
        "Governor Roger Drake portrait"
    ]
}

for req_key, q_list in queries.items():
    print(f"\n=== Searching for {req_key} ===")
    for q in q_list:
        res = search_commons(q, 4)
        print(f"Query: '{q}' -> {len(res)} results:")
        for title in res:
            print(f"  {title}")
        time.sleep(1.2)
