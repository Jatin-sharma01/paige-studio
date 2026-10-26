import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = 'https://archive.org/download/administrationof00forr/administrationof00forr_scandata.xml'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    xml = resp.read().decode('utf-8', errors='ignore')

print("Scandata length:", len(xml))
for m in re.finditer(r'<page leafNum="(\d+)"[^>]*>(.*?)</page>', xml, re.DOTALL):
    leaf = m.group(1)
    content = m.group(2)
    pn = re.search(r'<pageNumber>([^<]+)</pageNumber>', content)
    if pn and int(pn.group(1)) in [14, 15, 16, 17, 18]:
        print(f"leafNum={leaf} -> pageNumber={pn.group(1)}")
