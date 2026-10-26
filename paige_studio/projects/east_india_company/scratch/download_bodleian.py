import requests
from pathlib import Path

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

scratch = Path("projects/east_india_company/scratch")

items = [
    ("fol14r.jpg", "https://upload.wikimedia.org/wikipedia/commons/f/f3/Bodleian_Library_Indian_paintings_MS._Douce_Or._a.3_fol14r.jpg"),
    ("fol31r.jpg", "https://upload.wikimedia.org/wikipedia/commons/5/5d/Bodleian_Library_Indian_paintings_MS._Douce_Or._a.3_fol31r.jpg")
]

for name, url in items:
    r = session.get(url, timeout=20)
    (scratch / name).write_bytes(r.content)
    print(f"Saved {name}: {len(r.content)} bytes")
