import urllib.request
import re

url = 'https://archive.org/download/bengalin175657se02hilluoft/bengalin175657se02hilluoft_djvu.xml'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    curr_page = 0
    while True:
        line = resp.readline().decode('utf-8', errors='ignore')
        if not line:
            break
        if '<PARAM name="PAGE"' in line:
            curr_page += 1
        if re.search(r'>\s*215\s*<', line):
            print('Word 215 found at sequence page:', curr_page)
        if re.search(r'>\s*383\s*<', line):
            print('Word 383 found at sequence page:', curr_page)
