import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

def search_commons(query, limit=10):
    q_enc = urllib.parse.quote(query)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={q_enc}&srnamespace=6&format=json&srlimit={limit}"
    req = urllib.request.Request(url, headers={'User-Agent': 'EICDocBot/1.0'})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            return [x['title'] for x in data.get('query', {}).get('search', [])]
    except Exception as e:
        print(f"Error searching '{query}': {e}")
        return []

queries = {
    'r015_coin': [
        "East India Company silver rupee Arcot",
        "East India Company gold mohur coin",
        "Bengal Presidency rupee coin obverse reverse"
    ],
    'r021_red_fort': [
        "Red Fort Delhi Thomas Daniell",
        "Lahore Gate Delhi painting Daniell",
        "Red Fort Delhi Company School painting",
        "Mazhar Ali Khan Red Fort Delhi"
    ],
    'r050_roe': [
        "Thomas Roe Jahangir",
        "Sir Thomas Roe court of Ajmer",
        "Sir Thomas Roe at the court of Ajmer 1614 mural",
        "Terry Voyage to East-India Roe Jahangir"
    ],
    'r051_james_i': [
        "Paul van Somer King James I",
        "John de Critz King James I",
        "James I of England by Paul van Somer"
    ],
    'r053_thomas_best': [
        "Captain Thomas Best",
        "Thomas Best naval portrait",
        "Thomas Best East India Company"
    ],
    'r056_fort_st_george': [
        "Jan van Ryne Fort St George Madras",
        "Fort St George Madras 1754 Van Ryne",
        "Thomas Daniell Fort St George Madras",
        "View of Fort St George Madras 18th century"
    ]
}

for req_key, q_list in queries.items():
    print(f"\n=== Searching for {req_key} ===")
    for q in q_list:
        res = search_commons(q, 5)
        print(f"Query: '{q}' -> {len(res)} results:")
        for title in res[:4]:
            print(f"  {title}")
