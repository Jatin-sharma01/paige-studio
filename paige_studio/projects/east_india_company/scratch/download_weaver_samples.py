import requests
from pathlib import Path

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

scratch = Path("projects/east_india_company/scratch")
for img_id in ["V0045532", "V0045306", "V0045300", "V0045309"]:
    thumb_url = f"https://iiif.wellcomecollection.org/image/{img_id}/full/800,/0/default.jpg"
    r = session.get(thumb_url, timeout=15)
    out_file = scratch / f"{img_id}.jpg"
    out_file.write_bytes(r.content)
    print(f"Saved {out_file} ({len(r.content)} bytes)")
