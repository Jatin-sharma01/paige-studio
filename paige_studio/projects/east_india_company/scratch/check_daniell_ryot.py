import requests

UA = "EastIndiaCompanyDocProject/5.0 (history_doc_project@library.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

for t in [
    "File:Thomas Daniell - Riverside Village, Bengal, Upper India - B2000.6.176 - Yale Center for British Art.jpg",
    "File:Ryot.jpg",
    "File:Daniell Bengal village.JPG"
]:
    url = "https://commons.wikimedia.org/w/api.php"
    params = {
        "action": "query",
        "titles": t,
        "prop": "imageinfo",
        "iiprop": "url|size|extmetadata",
        "format": "json"
    }
    r = session.get(url, params=params, timeout=10)
    pages = r.json().get("query", {}).get("pages", {})
    for pid, p in pages.items():
        if "imageinfo" in p:
            ii = p["imageinfo"][0]
            meta = ii.get("extmetadata", {})
            print(f"=== {t} ===")
            print(f"Dims: {ii['width']}x{ii['height']}")
            print(f"URL: {ii['url']}")
            print(f"License: {meta.get('LicenseShortName', {}).get('value')}")
            print(f"Desc: {meta.get('ImageDescription', {}).get('value')[:200] if meta.get('ImageDescription') else 'None'}")
