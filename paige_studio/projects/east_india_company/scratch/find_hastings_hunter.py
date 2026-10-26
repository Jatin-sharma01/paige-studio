import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = 'https://archive.org/download/annalsofruralben00huntuoft/annalsofruralben00huntuoft_djvu.txt'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    raw = resp.read().decode('utf-8', errors='ignore')

# Search for Hastings on famine
for m in re.finditer(r'Warren Hastings', raw, re.IGNORECASE):
    pos = m.start()
    snippet = raw[max(0, pos-50):min(len(raw), pos+200)]
    if 'revenue' in snippet.lower() or 'letter' in snippet.lower() or 'court of directors' in snippet.lower():
        print(f"Match at {pos}:")
        print(snippet)
        print("---")
