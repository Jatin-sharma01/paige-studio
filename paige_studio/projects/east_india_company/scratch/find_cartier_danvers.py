import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = 'https://archive.org/download/bengalitschiefsa00danvrich/bengalitschiefsa00danvrich_djvu.txt'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    raw = resp.read().decode('utf-8', errors='ignore')

print("Length of Danvers text:", len(raw))
# Find Cartier
for m in re.finditer(r'Cartier', raw, re.IGNORECASE):
    pos = m.start()
    print(f"Match at {pos}:")
    print(raw[max(0, pos-50):min(len(raw), pos+250)])
    print("---")
