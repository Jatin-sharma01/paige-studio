import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = 'https://archive.org/download/abp2054.0001.001.umich.edu/abp2054.0001.001.umich.edu_scandata.xml'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    xml = resp.read().decode('utf-8', errors='ignore')

for m in re.finditer(r'<page leafNum="(\d+)"[^>]*>(.*?)</page>', xml, re.DOTALL):
    leaf = m.group(1)
    content = m.group(2)
    pt = re.search(r'<pageType>([^<]+)</pageType>', content)
    pn = re.search(r'<pageNumber>([^<]+)</pageNumber>', content)
    if pt and ('Title' in pt.group(1) or 'Front' in pt.group(1)):
        print(f"leafNum={leaf} -> pageType={pt.group(1)}, pageNumber={pn.group(1) if pn else None}")
