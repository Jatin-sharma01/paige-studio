import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

USER_AGENT = 'EastIndiaCompanyDocProject/1.0 (contact: user@example.com)'

def get_file_info(title):
    t_enc = urllib.parse.quote(title)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={t_enc}&prop=imageinfo&iiprop=url|size&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            pages = data.get('query', {}).get('pages', {})
            for pid, pdata in pages.items():
                if 'imageinfo' in pdata:
                    info = pdata['imageinfo'][0]
                    return {
                        'title': title,
                        'url': info.get('url'),
                        'width': info.get('width'),
                        'height': info.get('height'),
                        'size': info.get('size')
                    }
    except Exception as e:
        print(f"Error {title}: {e}")
    return None

# Check r091
print("--- r091: Nadir Shah at the sack of Delhi ---")
info91 = get_file_info("File:Nadir Shah at the sack of Delhi - Battle scene with Nader Shah on horseback, possibly by Muhammad Ali ibn Abd al-Bayg ibn Ali Quli Jabbadar, mid-18th century, Museum of Fine Arts, Boston.jpg")
if info91:
    print(f"  {info91['title']}: {info91['width']}x{info91['height']} ({info91['size']} bytes)")
    print(f"  URL: {info91['url']}")
time.sleep(1.2)

# Check r098
print("\n--- r098: Siraj-ud-Daula ---")
info98 = get_file_info("File:Siraj-ud-Daula, Subedar of Bengal.jpg")
if info98:
    print(f"  {info98['title']}: {info98['width']}x{info98['height']} ({info98['size']} bytes)")
    print(f"  URL: {info98['url']}")
time.sleep(1.2)
