import requests, json, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

url = "https://archive.org/fulltext/inside.php?item_id=india.history.resource.92253&q=East+India+Stock+Dividend+Redemption"
r = requests.get(url, headers=headers)
print("Inside search response:", r.status_code)
try:
    data = r.json()
    print("Matches:", len(data.get('matches', [])))
    for m in data.get('matches', []):
        print(m)
except Exception as e:
    print(e, r.text[:300])
