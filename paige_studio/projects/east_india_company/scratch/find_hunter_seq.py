from pathlib import Path
import re

# Downloaded or read text
import urllib.request

url = 'https://archive.org/download/annalsofruralben00huntuoft/annalsofruralben00huntuoft_djvu.txt'
req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research)'})
with urllib.request.urlopen(req) as resp:
    raw = resp.read().decode('utf-8', errors='ignore')

pages = raw.split('\x0c')
print(f"Total pages: {len(pages)}")

for idx, page in enumerate(pages):
    if 'THE ANNALS OF RURAL BENGAL' in page.upper() and 'HUNTER' in page.upper():
        print(f"Title page match at sequence index: {idx+1}")
        print(page[:300])
        print("---")
        break

for idx, page in enumerate(pages):
    if 'CHAPTER II' in page.upper() and 'FAMINE' in page.upper():
        print(f"Chapter II Famine match at sequence index: {idx+1}")
        print(page[:400])
        print("---")
        break
