import requests, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

url = "https://archive.org/download/queens-proclamation/Queen'sProclamation_djvu.txt"
r = requests.get(url, headers=headers)
print("Length of text:", len(r.text))
print("First 1500 chars:\n", r.text[:1500])
