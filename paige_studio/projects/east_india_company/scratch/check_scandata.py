import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = 'https://archive.org/download/annalsofruralben00huntuoft/annalsofruralben00huntuoft_scandata.xml'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    xml = resp.read().decode('utf-8', errors='ignore')

# find page where pageNumber is 19, or pageType is Title
for m in re.finditer(r'<page leafNum="(\d+)"[^>]*>(.*?)</page>', xml, re.DOTALL):
    leaf = m.group(1)
    content = m.group(2)
    if 'Title' in content or 'pageNumber>19<' in content or 'pageNumber>26<' in content:
        # extract pageNumber
        pn = re.search(r'<pageNumber>([^<]+)</pageNumber>', content)
        pt = re.search(r'<pageType>([^<]+)</pageType>', content)
        print(f"leafNum={leaf} -> pageType={pt.group(1) if pt else None}, pageNumber={pn.group(1) if pn else None}")
