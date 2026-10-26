import requests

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

print("--- Shah Alam mohur specific ---")
for res in search_commons("mohur 'Shah Alam' OR 'gold mohur' Murshidabad", limit=8):
    print(f"{res['title']} ({res['width']}x{res['height']})\n  {res['url']}")

print("\n--- Weaver painting / Company school ---")
for res in search_commons("weaver India Company School OR 'Weaver' Solvyns OR 'Weaver' British Library", limit=8):
    print(f"{res['title']} ({res['width']}x{res['height']})\n  {res['url']}")

print("\n--- Edmond Scott Weaver engraving ---")
for res in search_commons("Weaver Edmond Scott", limit=3):
    print(f"{res['title']} ({res['width']}x{res['height']})\n  {res['url']}")
