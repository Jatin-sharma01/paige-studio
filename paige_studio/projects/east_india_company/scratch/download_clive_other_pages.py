import requests
from pathlib import Path

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

scratch = Path("projects/east_india_company/scratch")
for page in [1, 2, 6, 7]:
    p_url = f"https://archive.org/download/lordclivesspeech00cliviala/page/n{page}_w800.jpg"
    r = session.get(p_url, timeout=15)
    fpath = scratch / f"clive_page_n{page}.jpg"
    fpath.write_bytes(r.content)
    print(f"Saved {fpath} ({len(r.content)} bytes)")
