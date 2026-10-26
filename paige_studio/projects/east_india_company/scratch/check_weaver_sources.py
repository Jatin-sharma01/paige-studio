import requests
import json

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

# Check Devis paintings
url = "https://commons.wikimedia.org/w/api.php"
params = {
    "action": "query",
    "format": "json",
    "generator": "search",
    "gsrsearch": "Arthur William Devis Weaver OR Patna OR Indian industry",
    "gsrlimit": 10,
    "gsrnamespace": 6,
    "prop": "imageinfo",
    "iiprop": "url|size|extmetadata"
}
r = session.get(url, params=params, timeout=15)
pages = r.json().get("query", {}).get("pages", {})
print("=== DEVIS SEARCH ===")
for pid, p in pages.items():
    title = p.get("title", "")
    ii = p.get("imageinfo", [{}])[0]
    print(f"{title} ({ii.get('width')}x{ii.get('height')}): {ii.get('url')}")

# Check Archive.org b30456654 files/metadata
url_ia = "https://archive.org/metadata/b30456654"
r_ia = session.get(url_ia, timeout=15)
meta = r_ia.json()
files = meta.get("files", [])
jp2_or_images = [f["name"] for f in files if "jp2" in f.get("format", "").lower() or "jpg" in f.get("name", "").lower()]
print(f"\n=== Archive.org b30456654 files count: {len(files)} ===")
print("Sample files:", jp2_or_images[:10])
