import requests

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

# Search Walters
r = session.get("https://art.thewalters.org/browse/category/south-and-southeast-asian-art/?search=35.176", timeout=10)
print(r.status_code, len(r.text))
import re
links = re.findall(r'href="(/detail/[^"]+)"', r.text)
print(set(links))
