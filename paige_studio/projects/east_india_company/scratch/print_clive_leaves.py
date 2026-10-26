import urllib.request
import re

url = "https://archive.org/download/lordclivesspeech00cliviala/lordclivesspeech00cliviala_djvu.xml"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req, timeout=15) as resp:
    content = resp.read().decode('utf-8', errors='ignore')

pages = re.findall(r'<OBJECT[^>]+>.*?</OBJECT>', content, re.DOTALL)
for i in range(10):
    p = pages[i]
    m_use = re.search(r'usemap="([^"]+)"', p)
    fname = m_use.group(1) if m_use else f"page_{i}"
    text = ' '.join(re.sub(r'<[^>]+>', ' ', p).split())
    print(f"--- Leaf {i+1} ({fname}) ---")
    print(text[:200])
