import urllib.request
import re

url = 'https://archive.org/download/bengalin175657se02hilluoft/bengalin175657se02hilluoft_djvu.txt'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as resp:
    text = resp.read().decode('utf-8', errors='ignore')

print('Length of txt:', len(text))

# Search for Alinagar / Articles of Agreement / Treaty
for pattern in [r'Treaty of Alinagar', r'Treaty with the Nawab', r'Articles of Agreement with', r'Treaty with Jaffir', r'Treaty with Meer Jaffier']:
    matches = list(re.finditer(pattern, text, re.IGNORECASE))
    print(f'Pattern "{pattern}": {len(matches)} matches')
    for m in matches[:3]:
        pos = m.start()
        print('  Snippet:', text[max(0, pos-40):min(len(text), pos+120)].replace('\n', ' '))
