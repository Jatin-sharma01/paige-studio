import requests, json, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

# Let's check 92253_page_numbers.json or fetch the table of contents
url = "https://archive.org/download/india.history.resource.92253/92253_page_numbers.json"
r = requests.get(url, headers=headers)
print("page_numbers.json status:", r.status_code)
if r.status_code == 200:
    data = r.json()
    pages = data.get('pages', [])
    print("Total pages in json:", len(pages))
    # print first 10
    print(pages[:5])

# Also check if there is a djvu.txt or search stream
url_txt = "https://archive.org/download/india.history.resource.92253/92253_djvu.txt"
r_head = requests.head(url_txt, headers=headers)
print("djvu.txt head status:", r_head.status_code, r_head.headers.get('content-length'))
