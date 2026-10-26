import urllib.request
import re

url = 'https://archive.org/download/india.history.resource.347/347_djvu.xml'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    buf = ''
    curr_page = ''
    while True:
        chunk = resp.read(65536).decode('utf-8', errors='ignore')
        if not chunk:
            break
        buf += chunk
        for m in re.finditer(r'<PARAM name="PAGE" value="([^"]+)"/>', buf):
            curr_page = m.group(1)
        if 'DEPLORABLE' in buf:
            print('Current page value:', curr_page)
            break
        if len(buf) > 100000:
            buf = buf[-50000:]
