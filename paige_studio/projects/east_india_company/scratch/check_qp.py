import requests, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

url = "https://archive.org/metadata/queens-proclamation"
r = requests.get(url, headers=headers)
meta = r.json()
print("Title:", meta.get('metadata', {}).get('title'))
print("Description:", meta.get('metadata', {}).get('description'))
for f in meta.get('files', []):
    print(" ", f.get('name'), f.get('size'), f.get('format'))
