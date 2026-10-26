import requests

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

# Download full text djvu.txt or search
txt_url = "https://archive.org/stream/annalsofruralben01hunt/annalsofruralben01hunt_djvu.txt"
print("Fetching djvu text...")
r = session.get(txt_url, timeout=30)
text = r.text
print(f"Downloaded text length: {len(text)} chars")

import re
matches = [m.start() for m in re.finditer(r"one-third", text, re.IGNORECASE)]
print(f"Found {len(matches)} matches for 'one-third'")
for idx in matches[:5]:
    snippet = text[max(0, idx - 150):min(len(text), idx + 250)]
    print("-" * 50)
    print(snippet)
