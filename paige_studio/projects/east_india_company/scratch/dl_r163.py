import requests

UA = "EastIndiaCompanyDocProject/5.0 (history_doc_project@library.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

# Check info for LACMA Writers Building
t = "File:The Writers' Buildings, Calcutta LACMA M.2010.158a-b (2 of 3).jpg"
url = "https://commons.wikimedia.org/w/api.php"
params = {
    "action": "query",
    "titles": t,
    "prop": "imageinfo",
    "iiprop": "url|size|extmetadata",
    "format": "json"
}
r = session.get(url, params=params, timeout=10).json()
pages = r.get("query", {}).get("pages", {})
for pid, p in pages.items():
    if "imageinfo" in p:
        ii = p["imageinfo"][0]
        meta = ii.get("extmetadata", {})
        print("Dims:", ii["width"], "x", ii["height"])
        print("URL:", ii["url"])
        print("License:", meta.get("LicenseShortName", {}).get("value"))
        r_img = session.get(ii["url"], timeout=20)
        with open("projects/east_india_company/scratch/r163_writers.jpg", "wb") as f:
            f.write(r_img.content)
        print("Saved r163_writers.jpg:", len(r_img.content))
