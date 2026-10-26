import requests
import json

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

# Check Archive.org metadata for lordclivesspeech00cliviala
url = "https://archive.org/metadata/lordclivesspeech00cliviala"
r = session.get(url, timeout=15)
meta = r.json()
files = meta.get("files", [])
jp2_zip = [f for f in files if "jp2.zip" in f.get("name", "")]
print("JP2 zip:", jp2_zip)

# Check page images
# We know n8 was page 1 of the speech text. What about n1, n2, n3, n4, n5, n6?
for page in [1, 2, 3, 4, 5, 6, 7, 8]:
    p_url = f"https://archive.org/download/lordclivesspeech00cliviala/page/n{page}_w800.jpg"
    r_head = session.head(p_url, timeout=10)
    print(f"Page n{page}: {r_head.status_code}")
