import requests
from pathlib import Path

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

scratch = Path("projects/east_india_company/scratch")

items = [
    ("r127_mohur.jpg", "https://upload.wikimedia.org/wikipedia/commons/7/75/India_1835_2_Mohurs.jpg"),
    ("r139_patna.jpg", "https://upload.wikimedia.org/wikipedia/commons/8/80/Patna_seen_from_the_Ganges%2C_Bihar._Coloured_aquatint_by_Thom_Wellcome_V0050469.jpg"),
    ("r146_diwani.jpg", "https://upload.wikimedia.org/wikipedia/commons/7/7c/The_Treaty_of_Allahabad%2C_August_16%2C_1765.jpg"),
]

for name, url in items:
    print(f"Downloading {name}...")
    r = session.get(url, timeout=30)
    out = scratch / name
    out.write_bytes(r.content)
    print(f"Saved {name}: {len(r.content)} bytes")
