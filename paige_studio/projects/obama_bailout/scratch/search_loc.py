import urllib.request
import urllib.parse
import json

UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

def search_loc(q):
    url = f"https://www.loc.gov/photos/?q={urllib.parse.quote(q)}&fo=json"
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        d = json.loads(r.read().decode('utf-8'))
    for item in d.get('results', [])[:10]:
        title = item.get('title')
        date = item.get('date')
        img_urls = item.get('image_url', [])
        print(f"- {title} ({date})")
        print(f"  URL: {item.get('url')}")
        if img_urls:
            print(f"  Img: {img_urls[-1]}")

print("=== LOC: Carol Highsmith Grant Park 2008 ===")
try:
    search_loc("Carol Highsmith Grant Park 2008")
except Exception as e:
    print("Error:", e)
