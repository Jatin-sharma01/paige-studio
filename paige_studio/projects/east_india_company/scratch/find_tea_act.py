import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = 'https://archive.org/download/abp2054.0001.001.umich.edu/abp2054.0001.001.umich.edu_djvu.txt'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    raw = resp.read().decode('utf-8', errors='ignore')

print("Length of Tea Leaves text:", len(raw))
# Find Tea Act of 1773 or An Act to allow a drawback
for m in re.finditer(r'TEA ACT|13 GEORGE III|drawback upon the exportation of tea', raw, re.IGNORECASE):
    pos = m.start()
    print(f"Match at {pos}:")
    print(raw[max(0, pos-50):min(len(raw), pos+250)])
    print("---")
