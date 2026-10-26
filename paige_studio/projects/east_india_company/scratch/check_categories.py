import requests, json, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

def get_categories(file_title):
    url = 'https://commons.wikimedia.org/w/api.php'
    params = {
        'action': 'query',
        'titles': f"File:{file_title}",
        'prop': 'categories',
        'format': 'json'
    }
    r = requests.get(url, params=params, headers=headers)
    pages = r.json().get('query', {}).get('pages', {})
    for pid, p in pages.items():
        print("Categories for", p.get('title'))
        for cat in p.get('categories', []):
            print("  ", cat.get('title'))

def list_category_members(cat_title):
    print("Members of", cat_title)
    url = 'https://commons.wikimedia.org/w/api.php'
    params = {
        'action': 'query',
        'list': 'categorymembers',
        'cmtitle': cat_title,
        'cmlimit': 30,
        'format': 'json'
    }
    r = requests.get(url, params=params, headers=headers)
    for m in r.json().get('query', {}).get('categorymembers', []):
        print("  ", m.get('title'))

get_categories("Image_victoria_proclamation1858c.JPG")
