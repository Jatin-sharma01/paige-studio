import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = 'https://archive.org/download/dli.ministry.03110/dli.ministry.03110_djvu.txt'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req) as resp:
        raw = resp.read(150000).decode('utf-8', errors='ignore')
    m = re.search(r'THE EAST INDIA COMPANY ACT, 1773|REGULATING ACT, 1773|13 Geo. III, c. 63', raw, re.IGNORECASE)
    if m:
        pos = m.start()
        print("Found Regulating Act at char", pos)
        print(raw[max(0, pos-50):min(len(raw), pos+350)])
    else:
        print("Not found in first 150KB")
except Exception as e:
    print("Error:", e)
