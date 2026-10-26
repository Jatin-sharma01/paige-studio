import urllib.request
import re

url = 'https://archive.org/download/bengalin175657se02hilluoft/bengalin175657se02hilluoft_djvu.xml'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    buf = ''
    curr_page = ''
    p_alinagar = None
    p_mirjafar = None
    while True:
        chunk = resp.read(65536).decode('utf-8', errors='ignore')
        if not chunk:
            break
        buf += chunk
        for m in re.finditer(r'<PARAM name="PAGE" value="([^"]+)"/>', buf):
            curr_page = m.group(1)
        if not p_alinagar and 'finally signed by the Nawab' in buf:
            p_alinagar = curr_page
            print('Alinagar sequence page:', curr_page)
        if not p_mirjafar and 'Proposed articles of agreement between' in buf:
            p_mirjafar = curr_page
            print('Mir Jafar sequence page:', curr_page)
        if p_alinagar and p_mirjafar:
            break
        if len(buf) > 100000:
            buf = buf[-50000:]
