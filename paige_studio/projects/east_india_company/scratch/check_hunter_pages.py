import requests
import json
from pathlib import Path

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

# Check Hunter Annals of Rural Bengal on Archive.org
print("=== CHECKING HUNTER ANNALS ON ARCHIVE.ORG ===")
# cu31924024069878
url_cu = "https://archive.org/metadata/cu31924024069878"
r_cu = session.get(url_cu, timeout=15).json()
files = r_cu.get("files", [])
print(f"cu31924024069878 files count: {len(files)}")

# Check pages 1 to 10 for title page
scratch = Path("projects/east_india_company/scratch")
for p in [3, 5, 7, 9]:
    p_url = f"https://archive.org/download/cu31924024069878/page/n{p}_w800.jpg"
    r = session.get(p_url, timeout=10)
    (scratch / f"hunter_n{p}.jpg").write_bytes(r.content)
    print(f"Saved hunter_n{p}.jpg: {len(r.content)} bytes")

# Also search for Hastings letter passage in Annals of Rural Bengal
# In Hunter 1868, let's search via Archive.org full-text search
url_search = "https://archive.org/advancedsearch.php"
params = {
    "q": "identifier:cu31924024069878 AND \"at least one-third of the inhabitants\"",
    "output": "json"
}
# Let's search inside book
url_inside = "https://archive.org/fulltext/cu31924024069878?q=\"at+least+one-third\""
r_ins = session.get(url_inside, timeout=10)
print(f"Inside book search status: {r_ins.status_code}")
if r_ins.status_code == 200:
    print("Match snippets:", r_ins.text[:500])
