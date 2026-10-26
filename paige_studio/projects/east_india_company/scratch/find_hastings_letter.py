import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = 'https://archive.org/download/annalsofruralben00huntuoft/annalsofruralben00huntuoft_djvu.txt'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    raw = resp.read().decode('utf-8', errors='ignore')

# Search for Hastings 3 November 1772 letter
m = re.search(r'3d November 1772|3rd November 1772|November 3, 1772', raw, re.IGNORECASE)
if m:
    pos = m.start()
    print("Found Hastings letter at char", pos)
    print(raw[max(0, pos-100):min(len(raw), pos+400)])
else:
    print("Not found by exact date, searching 'former standard'")
    m2 = re.search(r'former standard', raw, re.IGNORECASE)
    if m2:
        pos = m2.start()
        print("Found 'former standard' at char", pos)
        print(raw[max(0, pos-100):min(len(raw), pos+400)])
