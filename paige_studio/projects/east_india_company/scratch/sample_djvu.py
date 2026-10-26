import requests, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

url = "https://archive.org/download/india.history.resource.92253/92253_djvu.txt"
r = requests.get(url, headers=headers, stream=True)

raw = ""
for chunk in r.iter_content(chunk_size=1024*16, decode_unicode=True):
    raw += chunk
    if len(raw) > 50000:
        break

print("Length of raw:", len(raw))
print("Sample raw text:\n", raw[:1000])
