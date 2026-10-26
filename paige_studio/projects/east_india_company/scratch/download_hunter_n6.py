import requests
from pathlib import Path

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

scratch = Path("projects/east_india_company/scratch")
p_url = "https://archive.org/download/cu31924024069878/page/n6_w800.jpg"
r = session.get(p_url, timeout=10)
(scratch / "hunter_n6.jpg").write_bytes(r.content)
print(f"Saved hunter_n6.jpg: {len(r.content)} bytes")
