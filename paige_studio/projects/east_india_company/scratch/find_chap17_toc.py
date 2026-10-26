import requests, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

url = "https://archive.org/download/india.history.resource.92253/92253_djvu.txt"
r = requests.get(url, headers=headers, stream=True)

raw = ""
for chunk in r.iter_content(chunk_size=1024*64, decode_unicode=True):
    raw += chunk
    if "17. An Act" in raw or "East India" in raw:
        idx = raw.find("17.")
        if idx != -1:
            print("Found 17.:", raw[max(0, idx-100):min(len(raw), idx+300)])
            break
    if len(raw) > 200000:
        print("Reached 200k bytes without match")
        break
