import requests
from pathlib import Path

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

scratch = Path("projects/east_india_company/scratch")

# Let's get Walters 35176A image info
url = "https://commons.wikimedia.org/w/api.php"
params = {
    "action": "query",
    "format": "json",
    "titles": "File:Indian - Leaf from Bound Collection of 20 Miniatures Depicting Village Life - Walters 35176A.jpg",
    "prop": "imageinfo",
    "iiprop": "url|size|extmetadata"
}
r = session.get(url, params=params, timeout=10).json()
pages = r.get("query", {}).get("pages", {})
for pid, p in pages.items():
    ii = p.get("imageinfo", [{}])[0]
    img_url = ii.get("url")
    print("Walters url:", img_url)
    if img_url:
        r_img = session.get(img_url, timeout=20)
        (scratch / "r152_walters_plough.jpg").write_bytes(r_img.content)
        print("Saved r152_walters_plough.jpg:", len(r_img.content))
