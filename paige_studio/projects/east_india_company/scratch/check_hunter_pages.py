import urllib.request
import json
import re

url = 'https://archive.org/download/annalsofruralben00huntuoft/annalsofruralben00huntuoft_djvu.txt'
req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2 (faceless history channel research)'})
with urllib.request.urlopen(req) as resp:
    text = resp.read().decode('utf-8', errors='ignore')

print("Text length:", len(text))
# Find Title Page and Famine of 1770
lines = text.splitlines()
for i, line in enumerate(lines[:1000]):
    if 'ANNALS' in line.upper() and 'RURAL BENGAL' in line.upper():
        print(f"Line {i}: {line}")
    if 'THE FAMINE OF 1770' in line.upper():
        print(f"Line {i}: {line}")

# Find Chapter II The Famine of 1770
matches = [i for i, line in enumerate(lines) if 'THE FAMINE OF 1770' in line.upper()]
print("Famine matches at lines:", matches[:5])
for m in matches[:3]:
    print("Context around", m)
    for j in range(max(0, m-5), min(len(lines), m+15)):
        print(f"  {j}: {lines[j]}")
