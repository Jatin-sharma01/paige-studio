import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = 'https://archive.org/download/administrationof00forr/administrationof00forr_djvu.txt'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    raw = resp.read().decode('utf-8', errors='ignore')

print("Length of Forrest text:", len(raw))
# Find famine or 1770 or 3 November
for m in re.finditer(r'famine|revenue.*1772', raw, re.IGNORECASE):
    pos = m.start()
    snippet = raw[max(0, pos-50):min(len(raw), pos+200)]
    print(f"Match at {pos}:")
    print(snippet)
    print("---")
    if pos > 100000:
        break
