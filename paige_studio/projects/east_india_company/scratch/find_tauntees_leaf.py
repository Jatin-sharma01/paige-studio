import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = "https://archive.org/download/b30450548/b30450548_djvu.xml"
req = urllib.request.Request(url, headers={'User-Agent': 'EastIndiaDocBot/1.0'})
text = urllib.request.urlopen(req).read().decode('utf-8', errors='ignore')

matches = re.findall(r'<OBJECT[^>]+leafNum="(\d+)"[^>]*>.*?TAUNTEES', text, re.DOTALL)
print("Matched leafNums for TAUNTEES:", matches)
for m in matches:
    leaf = int(m)
    print(f"Leaf {leaf} (and next leaf {leaf+1})")
