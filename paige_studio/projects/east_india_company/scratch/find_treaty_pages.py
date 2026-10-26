import urllib.request
import re

url = 'https://archive.org/download/bengalin175657se02hilluoft/bengalin175657se02hilluoft_djvu.xml'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    buf = ''
    curr_page = ''
    page_215 = None
    page_383 = None
    while True:
        chunk = resp.read(65536).decode('utf-8', errors='ignore')
        if not chunk:
            break
        buf += chunk
        for m in re.finditer(r'<PARAM name="PAGE" value="([^"]+)"/>', buf):
            curr_page = m.group(1)
        if not page_215 and 'Treaty signed by the Nawab, 9 February' in buf and '215' in buf:
            # this is table of contents. We want the actual treaty text around page 215:
            pass
        if not page_215 and 'Treaty signed by the Nawab' in buf and 'Articles of the Treaty' in buf:
            page_215 = curr_page
            print('Actual Treaty of Alinagar page:', curr_page)
        if not page_383 and 'Treaty between Mir Jafar and the Company' in buf and '1757' in buf:
            # check if body text
            if 'Agreed to the following articles' in buf or 'I swear by God and the Prophet' in buf:
                page_383 = curr_page
                print('Actual Mir Jafar treaty page:', curr_page)
        if page_215 and page_383:
            break
        if len(buf) > 100000:
            buf = buf[-50000:]
