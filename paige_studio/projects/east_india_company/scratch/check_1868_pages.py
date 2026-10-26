import requests
from pathlib import Path

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

scratch = Path("projects/east_india_company/scratch")

for p in [3, 4, 5, 6, 7, 8]:
    p_url = f"https://archive.org/download/annalsofruralben01hunt/page/n{p}_w800.jpg"
    r = session.get(p_url, timeout=10)
    if r.status_code == 200:
        (scratch / f"hunter_1868_n{p}.jpg").write_bytes(r.content)
        print(f"Saved hunter_1868_n{p}.jpg: {len(r.content)} bytes")
