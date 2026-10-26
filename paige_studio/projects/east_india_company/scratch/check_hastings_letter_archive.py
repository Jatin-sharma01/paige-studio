import requests
import json
from pathlib import Path

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

item_id = "bim_eighteenth-century_extract-of-a-letter-from_bengal-governor-and-cou_1772"
url = f"https://archive.org/metadata/{item_id}"
r = session.get(url, timeout=15)
meta = r.json()
files = meta.get("files", [])
print(f"Files count: {len(files)}")
for f in files:
    if "jp2" in f.get("name", "") or "pdf" in f.get("name", ""):
        print(f"  {f.get('name')} ({f.get('format')})")

scratch = Path("projects/east_india_company/scratch")
# Download page 1 and 2
for p in [1, 2, 3]:
    p_url = f"https://archive.org/download/{item_id}/page/n{p}_w800.jpg"
    r = session.get(p_url, timeout=10)
    if r.status_code == 200:
        (scratch / f"hastings_1772_letter_p{p}.jpg").write_bytes(r.content)
        print(f"Saved hastings_1772_letter_p{p}.jpg: {len(r.content)} bytes")
