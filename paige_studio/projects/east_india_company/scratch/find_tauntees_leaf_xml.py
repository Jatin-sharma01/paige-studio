import urllib.request
import re

url = "https://archive.org/download/b30450548/b30450548_djvu.xml"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req, timeout=15) as resp:
        content = resp.read().decode('utf-8', errors='ignore')
    for m in re.finditer(r'<OBJECT[^>]+usemap="([^"]+)"[^>]*>(.*?)</OBJECT>', content, re.DOTALL):
        fname = m.group(1)
        body = m.group(2)
        if 'TAUNTEES' in body.upper() or 'WEAVER' in body.upper():
            print(f"Found in {fname}!")
            # print snippet
            snippet = ' '.join(re.sub(r'<[^>]+>', ' ', body).split())
            print(" ", snippet[:200])
except Exception as e:
    print(f"Error: {e}")
