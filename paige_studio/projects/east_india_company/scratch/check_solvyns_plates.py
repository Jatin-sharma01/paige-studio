import urllib.request
import json
import re

url = "https://archive.org/download/b30450548/b30450548_djvu.txt"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req, timeout=15) as r:
        text = r.read().decode('utf-8', errors='ignore')
    print(f"Total length: {len(text)}")
    matches = re.findall(r'(PLATE\s+[IVXLCDM]+[^\n\r]+)', text)
    print("Found plates:")
    for m in matches[:30]:
        print(" ", m)
except Exception as e:
    print(f"Error: {e}")
