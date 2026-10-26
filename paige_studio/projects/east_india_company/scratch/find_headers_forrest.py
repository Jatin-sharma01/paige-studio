import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = 'https://archive.org/download/administrationof00forr/administrationof00forr_djvu.txt'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    raw = resp.read().decode('utf-8', errors='ignore')

# Search for "WARREN HASTINGS" running headers
headers = [m.start() for m in re.finditer(r'WARREN HASTINGS', raw, re.IGNORECASE)]
print(f"Total headers: {len(headers)}")
for h in headers[:15]:
    if h < 35000:
        print(f"Header at {h}: {raw[h-20:h+50]}")
