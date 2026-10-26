import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

# Stream read first 250KB of djvu.xml
url = 'https://archive.org/download/administrationof00forr/administrationof00forr_djvu.xml'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    data = resp.read(300000).decode('utf-8', errors='ignore')

# Match OBJECT and text
pos = data.find('former standard')
if pos != -1:
    print("Found 'former standard' at xml pos", pos)
    # find previous OBJECT tag
    prev_obj = data.rfind('<OBJECT', 0, pos)
    print("Previous OBJECT tag:", data[prev_obj:prev_obj+150])
else:
    print("Not found in first 300KB")
