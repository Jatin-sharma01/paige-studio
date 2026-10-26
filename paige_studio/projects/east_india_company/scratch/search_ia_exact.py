import requests, json, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

url = "https://archive.org/advancedsearch.php"
params = {
    'q': '"East India Stock Dividend Redemption Act"',
    'fl[]': 'identifier,title,year',
    'rows': 10,
    'output': 'json'
}
r = requests.get(url, params=params, headers=headers)
docs = r.json().get('response', {}).get('docs', [])
print("Direct search matches:", len(docs))
for d in docs:
    print(d.get('identifier'), d.get('title'), d.get('year'))

# Also search for dissolution of East India company in 1874
url = "https://archive.org/advancedsearch.php"
params = {
    'q': '"dissolution of the East India Company"',
    'fl[]': 'identifier,title,year',
    'rows': 10,
    'output': 'json'
}
r = requests.get(url, params=params, headers=headers)
docs = r.json().get('response', {}).get('docs', [])
print("\nDissolution search matches:", len(docs))
for d in docs:
    print(d.get('identifier'), d.get('title'), d.get('year'))
