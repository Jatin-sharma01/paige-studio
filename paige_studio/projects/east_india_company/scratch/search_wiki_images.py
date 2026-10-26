import requests, json, time, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

def search_wikipedia_images(title):
    print(f"=== Images in Wikipedia page: {title} ===")
    url = 'https://en.wikipedia.org/w/api.php'
    params = {
        'action': 'parse',
        'page': title,
        'prop': 'images',
        'format': 'json'
    }
    r = requests.get(url, params=params, headers=headers)
    images = r.json().get('parse', {}).get('images', [])
    for img in images:
        print('  ', img)
    time.sleep(1)

search_wikipedia_images("Government of India Act 1858")
search_wikipedia_images("East India Stock Dividend Redemption Act 1873")
search_wikipedia_images("Queen's Proclamation")
search_wikipedia_images("Charles Canning, 1st Earl Canning")
