import requests, json, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

def get_image_info(title):
    url = 'https://commons.wikimedia.org/w/api.php'
    params = {
        'action': 'query',
        'titles': f"File:{title}",
        'prop': 'imageinfo',
        'iiprop': 'url|size|mime|extmetadata',
        'format': 'json'
    }
    r = requests.get(url, params=params, headers=headers)
    pages = r.json().get('query', {}).get('pages', {})
    for pid, p in pages.items():
        print("Title:", p.get('title'))
        ii = p.get('imageinfo', [{}])[0]
        print("URL:", ii.get('url'))
        print("Size:", f"{ii.get('width')}x{ii.get('height')}")
        desc = ii.get('extmetadata', {}).get('ImageDescription', {}).get('value')
        print("Description:", desc[:200] if desc else None)

get_image_info("Image_victoria_proclamation1858c.JPG")
