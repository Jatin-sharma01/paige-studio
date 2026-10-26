import requests
import json
import re

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
headers = {
    'User-Agent': UA,
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
}

# Search BM web
url = "https://www.britishmuseum.org/collection/search?keyword=East%20India%20Company%20warehouse"
r = requests.get(url, headers=headers, timeout=15)
print("BM search status:", r.status_code, len(r.text))
matches = re.findall(r'/collection/object/([A-Z0-9_,]+)', r.text)
print("BM object matches:", set(matches[:10]))
