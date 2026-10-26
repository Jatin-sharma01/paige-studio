import urllib.request
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

url = "https://www.britishmuseum.org/collection/object/W_1933-0610-0-1"
req = urllib.request.Request(
    url,
    headers={
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
    }
)

try:
    with urllib.request.urlopen(req, timeout=10) as resp:
        html = resp.read().decode('utf-8', errors='ignore')
        print(f"Fetched {len(html)} bytes")
        imgs = re.findall(r'https://media\.britishmuseum\.org/media/Repository/Documents/[^"\'>\s]+', html)
        print("Found media URLs:", len(imgs))
        for img in set(imgs):
            print("  ", img)
except Exception as e:
    print("Error:", e)
