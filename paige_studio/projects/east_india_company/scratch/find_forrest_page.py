import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = 'https://archive.org/download/administrationof00forr/administrationof00forr_djvu.txt'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    raw = resp.read().decode('utf-8', errors='ignore')

pos = 25506
print("Context around char 25506:")
print(raw[pos-500:pos+500])

# Find page numbers nearby
# Look backward for digits alone on a line or running headers
before = raw[pos-2000:pos]
page_matches = re.findall(r'\n\s*(\d{1,3})\s*\n', before)
print("Page numbers found before:", page_matches[-5:])
after = raw[pos:pos+2000]
page_matches_after = re.findall(r'\n\s*(\d{1,3})\s*\n', after)
print("Page numbers found after:", page_matches_after[:5])
