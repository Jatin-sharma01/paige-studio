import urllib.request
import urllib.parse
import json
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

def get_file_info(title):
    t_enc = urllib.parse.quote(title)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={t_enc}&prop=imageinfo&iiprop=url|size|extmetadata&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': 'EICDocBot/1.0 (test@example.com)'})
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
                        'size': info.get('size'),
                        'desc_url': info.get('descriptionurl')
                    }
    except Exception as e:
        print(f"Error {title}: {e}")
    return None

def search_category(cat):
    c_enc = urllib.parse.quote(cat)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle=Category:{c_enc}&cmtype=file&cmlimit=20&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': 'EICDocBot/1.0 (test@example.com)'})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            return [x['title'] for x in data.get('query', {}).get('categorymembers', [])]
    except Exception as e:
        print(f"Error cat {cat}: {e}")
        return []

# 1. Coins for r015
print("--- COINS ---")
coin_files = search_category("Coins of the British East India Company")
for f in coin_files[:10]:
    print(" ", f)
time.sleep(1.5)

mohur_files = search_category("Mohurs of the British East India Company")
for f in mohur_files[:10]:
    print(" ", f)
time.sleep(1.5)

# 2. Red Fort r021
print("\n--- RED FORT ---")
for t in [
    "File:The Lahore Gate, detail from the 'The Delhi Panorama', by Mazhar Ali Khan, 1846.jpg",
    "File:The Delhi Gate, detail from the 'The Delhi Panorama', by Mazhar Ali Khan, 1846.jpg",
    "File:Reminiscences of Imperial Delhi East face of the palace of the Red Fort Delhi.png"
]:
    info = get_file_info(t)
    if info:
        print(f"  {info['title']}: {info['width']}x{info['height']} ({info['size']} bytes)")
    time.sleep(1.2)

# 3. Roe Jahangir r050
print("\n--- ROE JAHANGIR ---")
for t in [
    "File:Jahangir investing a courtier with a robe of honour watched by Sir Thomas Roe, English ambassador to the court of Jahangir at Agra from 1615-18, and others.jpg",
    "File:Mural in St Stephen's Hall - Sir Thomas Roe at the court of Ajmer, 1614.jpg"
]:
    info = get_file_info(t)
    if info:
        print(f"  {info['title']}: {info['width']}x{info['height']} ({info['size']} bytes)")
    time.sleep(1.2)

# 4. James I r051
print("\n--- JAMES I ---")
for t in [
    "File:Paul van Somer - James I of England (James VI of Scotland) - Google Art Project.jpg",
    "File:John de Critz - James VI and I, 1566 - 1625. King of Scotland 1567 - 1625. King of England and Ireland 1603 - 1625 - PG 561 - National Galleries of Scotland.jpg",
    "File:JamesIEngland.jpg"
]:
    info = get_file_info(t)
    if info:
        print(f"  {info['title']}: {info['width']}x{info['height']} ({info['size']} bytes)")
    time.sleep(1.2)

# 5. Fort St George r056
print("\n--- FORT ST GEORGE ---")
for t in [
    "File:Le fort St George sur la côte de Coromandel appartenant à la compagnie anglaise des Indes orientales - gravé par Jan van Ryne - btv1b532526042 (2 of 2).jpg"
]:
    info = get_file_info(t)
    if info:
        print(f"  {info['title']}: {info['width']}x{info['height']} ({info['size']} bytes)")
    time.sleep(1.2)
