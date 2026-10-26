import requests
import re

txt_url = "https://archive.org/stream/annalsofruralben01hunt/annalsofruralben01hunt_djvu.txt"
r = requests.get(txt_url, timeout=30)
text = r.text

for m in re.finditer(r"(?:diminution|one-third of the inhabitants|Court of Directors)", text, re.IGNORECASE):
    idx = m.start()
    snippet = text[max(0, idx - 80):min(len(text), idx + 180)]
    if "Hastings" in snippet or "population" in snippet or "November" in snippet:
        print("=" * 40)
        print(snippet)
