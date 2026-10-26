import urllib.request
import re

item = 'bengalin175657se02hilluoft'
url = f'https://archive.org/download/{item}/{item}_djvu.xml'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req) as resp:
        buf = ''
        curr_page = ''
        found_alinagar = None
        found_mir_jafar = None
        while True:
            chunk = resp.read(65536).decode('utf-8', errors='ignore')
            if not chunk:
                break
            buf += chunk
            for m in re.finditer(r'<PARAM name="PAGE" value="([^"]+)"/>', buf):
                curr_page = m.group(1)
            if not found_alinagar and ('Treaty with the Nawab' in buf or 'Treaty of Alinagar' in buf or 'Articles of Agreement with Serajah' in buf):
                found_alinagar = curr_page
                print('Found Alinagar on:', curr_page)
            if not found_mir_jafar and ('Treaty with Jaffir Ali' in buf or 'Treaty with Meer Jaffier' in buf or 'Treaty with Mir Jafar' in buf):
                found_mir_jafar = curr_page
                print('Found Mir Jafar treaty on:', curr_page)
            if found_alinagar and found_mir_jafar:
                break
            if len(buf) > 100000:
                buf = buf[-50000:]
except Exception as e:
    print('Error:', e)
