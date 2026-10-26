import requests
from pathlib import Path

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

scratch = Path("projects/east_india_company/scratch")
for p in range(8, 16):
    p_url = f"https://archive.org/download/cu31924024069878/page/n{p}_w800.jpg"
    r = session.get(p_url, timeout=10)
    (scratch / f"hunter_n{p}.jpg").write_bytes(r.content)
    print(f"Saved hunter_n{p}.jpg: {len(r.content)} bytes")
