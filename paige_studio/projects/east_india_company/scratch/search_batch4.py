import requests
import json
from pathlib import Path

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

def search_commons(query, limit=8):
    url = "https://commons.wikimedia.org/w/api.php"
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": query,
        "gsrlimit": limit,
        "gsrnamespace": 6,
        "prop": "imageinfo",
        "iiprop": "url|size|extmetadata"
    }
    r = session.get(url, params=params, timeout=15)
    pages = r.json().get("query", {}).get("pages", {})
    results = []
    for pid, p in pages.items():
        title = p.get("title", "")
        ii = p.get("imageinfo", [{}])[0]
        results.append({
            "title": title,
            "url": ii.get("url"),
            "width": ii.get("width"),
            "height": ii.get("height"),
        })
    return results

print("=== CHECKING BATCH 4 CANDIDATES ===")

# r152: Ploughing
print("\n--- r152: Ploughing ---")
for res in search_commons("Walters 35176A OR 'peasant ploughing' India OR 'ploughing' Company School", limit=5):
    print(f"{res['title']} ({res['width']}x{res['height']}): {res['url']}")

# r153: Granary
print("\n--- r153: Granary / Golghar ---")
for res in search_commons("Golghar Bankipur British Library OR Gola Patna", limit=5):
    print(f"{res['title']} ({res['width']}x{res['height']}): {res['url']}")

# r155: John Cartier
print("\n--- r155: John Cartier ---")
for res in search_commons("'John Cartier' governor OR 'John Cartier' Bengal", limit=5):
    print(f"{res['title']} ({res['width']}x{res['height']}): {res['url']}")

# r161: Rice harvest
print("\n--- r161: Rice harvest ---")
for res in search_commons("MS. Douce Or. a.3 OR 'rice harvest' Solvyns OR 'harvesting rice' India", limit=5):
    print(f"{res['title']} ({res['width']}x{res['height']}): {res['url']}")

# r163: Writers Buildings / Council House Calcutta
print("\n--- r163: Calcutta Council / Writers Buildings ---")
for res in search_commons("Writers Buildings Calcutta Daniell OR Council House Calcutta Daniell", limit=5):
    print(f"{res['title']} ({res['width']}x{res['height']}): {res['url']}")

# r164: Grain merchant Wellcome
print("\n--- r164: Grain merchant Wellcome ---")
for res in search_commons("V0045528 OR V0045314 OR 'rice seller' Wellcome", limit=5):
    print(f"{res['title']} ({res['width']}x{res['height']}): {res['url']}")
