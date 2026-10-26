import requests, json, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

url = "https://archive.org/download/india.history.resource.92253/92253_page_numbers.json"
r = requests.get(url, headers=headers)
data = r.json()
pages = data.get('pages', [])

for idx, p in enumerate(pages):
    pnum = str(p.get('pageNumber', '')).strip()
    if pnum in ['146', '147', '148', '149', '150']:
        print(f"Index {idx}, leafNum {p.get('leafNum')}: page {pnum}")
