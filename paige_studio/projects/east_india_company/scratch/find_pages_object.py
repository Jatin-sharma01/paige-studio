import urllib.request
import re

url = 'https://archive.org/download/bengalin175657se02hilluoft/bengalin175657se02hilluoft_djvu.xml'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    buf = ''
    while True:
        chunk = resp.read(65536).decode('utf-8', errors='ignore')
        if not chunk:
            break
        buf += chunk
        while '</OBJECT>' in buf:
            end_idx = buf.find('</OBJECT>')
            obj_str = buf[:end_idx+9]
            buf = buf[end_idx+9:]
            # get page name
            m_page = re.search(r'<PARAM name="PAGE" value="([^"]+)"/>', obj_str)
            page_val = m_page.group(1) if m_page else 'unknown'
            # strip xml tags to get plain words
            plain_words = ' '.join(re.findall(r'>([^<]+)<', obj_str))
            if '220' in plain_words and 'finally signed by the Nawab' in plain_words:
                print('Found Alinagar on page:', page_val)
            if '395' in plain_words and 'Proposed articles of agreement' in plain_words:
                print('Found Mir Jafar on page:', page_val)
