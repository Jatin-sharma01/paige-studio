import requests

UA = "PaigeStudio/0.2 (faceless history channel research; educational/documentary)"
headers = {'User-Agent': UA}

candidates = [
    "File:East India House by Thomas Shepherd c.1828..jpg",
    "File:Thomas Malton - East India House - B2001.2.1001 - Yale Center for British Art.jpg",
    "File:Anonymous - A View of the East-India House, Leadenhall Street, London - B1977.14.17469 - Yale Center for British Art.jpg",
    "File:Microcosm of London Plate 045 - India House, the Sale Room.jpg"
]

for c in candidates:
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={requests.utils.quote(c)}&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
    r = requests.get(url, headers=headers, timeout=10).json()
    pages = r.get("query", {}).get("pages", {})
    for pid, p in pages.items():
        if "imageinfo" in p:
            ii = p["imageinfo"][0]
            meta = ii.get("extmetadata", {})
            print("=" * 40)
            print("Title:", c)
            print("Dims:", ii["width"], "x", ii["height"])
            print("URL:", ii["url"])
            print("License:", meta.get("LicenseShortName", {}).get("value"))
            print("Desc:", meta.get("ImageDescription", {}).get("value")[:200] if meta.get("ImageDescription") else "None")
