import requests
from pathlib import Path

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

scratch = Path("projects/east_india_company/scratch")

url = "https://upload.wikimedia.org/wikipedia/commons/5/5a/Golghar_at_Bankipur%2C_near_Patna%2C_1814-15.jpg"
r = session.get(url, timeout=30)
(scratch / "r153_golghar.jpg").write_bytes(r.content)
print("Saved r153_golghar.jpg:", len(r.content))
