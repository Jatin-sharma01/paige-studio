import urllib.request
import re

url = "https://archive.org/download/lordclivespeech00cliv/lordclivespeech00cliv_djvu.xml"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req, timeout=15) as resp:
        content = resp.read().decode('utf-8', errors='ignore')
    pages = re.findall(r'<OBJECT[^>]+>.*?</OBJECT>', content, re.DOTALL)
    print(f"Total pages in lordclivespeech00cliv: {len(pages)}")
    for i in range(min(8, len(pages))):
        p = pages[i]
        text = ' '.join(re.sub(r'<[^>]+>', ' ', p).split())
        print(f"Page {i+1}: {text[:150]}")
except Exception as e:
    print(f"Error: {e}")
