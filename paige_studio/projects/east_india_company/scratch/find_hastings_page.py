import requests
import re

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

txt_url = "https://archive.org/stream/annalsofruralben01hunt/annalsofruralben01hunt_djvu.txt"
r = session.get(txt_url, timeout=30)
text = r.text

matches = [m.start() for m in re.finditer(r"Hastings.*?(?:Court of Directors|diminution|381|382|Appendix)", text, re.IGNORECASE | re.DOTALL)]
print(f"Found {len(matches)} matches")

for m in re.finditer(r"(?:Warren Hastings|Hastings).*?(?:Court of Directors|November 1772|3d November)", text, re.IGNORECASE):
    idx = m.start()
    snippet = text[max(0, idx - 100):min(len(text), idx + 350)]
    print("=" * 50)
    print(snippet)

# Also check for page numbers in Hunter where Hastings report is given
for m in re.finditer(r"diminution of the population", text, re.IGNORECASE):
    idx = m.start()
    snippet = text[max(0, idx - 150):min(len(text), idx + 250)]
    print("*" * 50)
    print(snippet)
