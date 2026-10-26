import requests

UA = "EastIndiaCompanyDocProject/5.0 (history_doc_project@library.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

# Check Thomas Malton East India House
url = "https://commons.wikimedia.org/w/api.php"
params = {
    "action": "query",
    "titles": "File:Thomas Malton - East India House - B2001.2.1001 - Yale Center for British Art.jpg|File:Anonymous - A View of the East-India House, Leadenhall Street, London - B1977.14.17469 - Yale Center for British Art.jpg|File:East India House by Thomas Shepherd c.1828..jpg",
    "prop": "imageinfo",
    "iiprop": "url|size",
    "format": "json"
}
r = session.get(url, params=params, timeout=10).json()
for pid, p in r.get("query", {}).get("pages", {}).items():
    if "imageinfo" in p:
        ii = p["imageinfo"][0]
        u = ii["url"]
        print(p["title"], "->", u)
        # Download with session
        r_img = session.get(u, timeout=20)
        fname = p["title"].replace("File:", "").replace(" ", "_")[:30] + ".jpg"
        with open(f"projects/east_india_company/scratch/{fname}", "wb") as f:
            f.write(r_img.content)
        print(f"  Saved {fname}: {len(r_img.content)} bytes")
