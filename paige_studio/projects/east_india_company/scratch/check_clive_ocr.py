import urllib.request
import re

url = "https://archive.org/download/lordclivesspeech00cliviala/lordclivesspeech00cliviala_djvu.xml"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req, timeout=15) as resp:
    content = resp.read().decode('utf-8', errors='ignore')

pages = re.findall(r'<OBJECT[^>]+>.*?</OBJECT>', content, re.DOTALL)
print(f"Total OBJECT pages: {len(pages)}")

for i, p in enumerate(pages[:10]):
    text = re.sub(r'<[^>]+>', ' ', p)
    text = ' '.join(text.split())
    if 'SPEECH' in text.upper() or 'CLIVE' in text.upper() or 'COMMONS' in text.upper():
        print(f"Page index {i+1}: {text[:150]}")
