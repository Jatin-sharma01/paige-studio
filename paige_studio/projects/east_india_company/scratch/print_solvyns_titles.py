import urllib.request
import re

url = "https://archive.org/download/b30450548/b30450548_djvu.txt"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req, timeout=15) as r:
    text = r.read().decode('utf-8', errors='ignore')

lines = text.splitlines()
for i, l in enumerate(lines):
    if l.strip().startswith('PLATE'):
        # print plate and next few lines
        title_lines = [lines[j].strip() for j in range(i, min(i+6, len(lines))) if lines[j].strip()]
        print(" | ".join(title_lines[:3]))
