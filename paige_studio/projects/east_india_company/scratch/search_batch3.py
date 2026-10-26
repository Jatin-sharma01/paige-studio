import requests
import json
from pathlib import Path

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

def search_commons(query, limit=10):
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
    data = r.json()
    pages = data.get("query", {}).get("pages", {})
    results = []
    for pid, p in pages.items():
        title = p.get("title", "")
        ii = p.get("imageinfo", [{}])[0]
        results.append({
            "title": title,
            "url": ii.get("url"),
            "width": ii.get("width"),
            "height": ii.get("height"),
            "desc": (ii.get("extmetadata", {}).get("ImageDescription", {}).get("value", "") or "")[:200]
        })
    return results

print("=== SEARCHING COMMONS ===")
# r127: Shah Alam II gold mohur or EIC gold mohur
print("\n--- r127: Shah Alam II gold mohur ---")
for res in search_commons("Shah Alam II mohur OR East India Company gold mohur", limit=6):
    print(f"{res['title']} ({res['width']}x{res['height']})\n  {res['url']}")

# r135: Bengal weaver Company school
print("\n--- r135: Bengal weaver Company school ---")
for res in search_commons("Bengal weaver Company school OR Solvyns weaver", limit=6):
    print(f"{res['title']} ({res['width']}x{res['height']})\n  {res['url']}")

# r139: Patna 1760s view or Mir Qasim
print("\n--- r139: Patna ---")
for res in search_commons("Patna Ganges Daniell OR Mir Qasim Patna", limit=6):
    print(f"{res['title']} ({res['width']}x{res['height']})\n  {res['url']}")

# r146: Diwani grant 1765 or Treaty of Allahabad
print("\n--- r146: Diwani grant 1765 Treaty of Allahabad ---")
for res in search_commons("Treaty of Allahabad 1765 OR Diwani farman 1765", limit=6):
    print(f"{res['title']} ({res['width']}x{res['height']})\n  {res['url']}")
