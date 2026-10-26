import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = 'https://archive.org/download/annalsofruralben00huntuoft/annalsofruralben00huntuoft_djvu.xml'
# Stream read up to 150KB to find page numbers
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    data = resp.read(500000).decode('utf-8', errors='ignore')

# Match <OBJECT ...> and page numbers
pages = re.findall(r'<OBJECT[^>]*pageno="([^"]*)"[^>]*>', data)
print("Found pagenos:", len(pages))
# Find occurrences of FAMINE or CHAPTER II
pos = data.find('CHAPTER II')
if pos != -1:
    print("Found CHAPTER II at position", pos)
    print(data[pos-200:pos+500])
else:
    print("CHAPTER II not found in first 500KB")
