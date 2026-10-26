import urllib.request
import json
import xml.etree.ElementTree as ET

# Download the scandata.xml or djvu.xml to check TOC / titles
# Or check the djvu.xml directly
meta_url = "https://archive.org/download/dli.ministry.01275/21331.G.P.%20954%20Ea77%20C_djvu.xml"
# Just read the first 100KB to see the structure
req = urllib.request.Request(meta_url, headers={'User-Agent': 'Mozilla/5.0', 'Range': 'bytes=0-100000'})
try:
    with urllib.request.urlopen(req) as resp:
        content = resp.read().decode('utf-8', errors='ignore')
        print("Got initial chunk of XML, length:", len(content))
        # Look for table of contents
        for line in content.splitlines()[:50]:
            print(line[:100])
except Exception as e:
    print("ERR:", e)
