import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = 'https://archive.org/download/annalsofruralben00huntuoft/annalsofruralben00huntuoft_djvu.txt'
req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2'})
with urllib.request.urlopen(req) as resp:
    raw = resp.read().decode('utf-8', errors='ignore')

# Search for "ANNALS OF RURAL BENGAL"
for m in re.finditer(r'ANNALS OF RURAL BENGAL', raw, re.IGNORECASE):
    pos = m.start()
    snippet = raw[max(0, pos-100):min(len(raw), pos+200)]
    print(f"Match at char {pos}:\n{snippet}\n---")

# Search for "FAMINE OF 17"
for m in re.finditer(r'FAMINE OF 17', raw, re.IGNORECASE):
    pos = m.start()
    snippet = raw[max(0, pos-100):min(len(raw), pos+200)]
    print(f"Famine match at char {pos}:\n{snippet}\n---")
