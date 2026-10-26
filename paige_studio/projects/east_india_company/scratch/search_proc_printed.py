import requests, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

url = "https://archive.org/advancedsearch.php"
params = {
    'q': 'title:("Proclamation") AND (Victoria OR India) AND 1858',
    'fl[]': 'identifier,title,year',
    'rows': 15,
    'output': 'json'
}
r = requests.get(url, params=params, headers=headers)
for d in r.json().get('response', {}).get('docs', []):
    print(d.get('identifier'), ":", d.get('title'))

# Also search for "Proclamation by the Queen in Council"
url = "https://archive.org/advancedsearch.php"
params = {
    'q': '"Proclamation by the Queen in Council" AND India',
    'fl[]': 'identifier,title,year',
    'rows': 15,
    'output': 'json'
}
r = requests.get(url, params=params, headers=headers)
print("--- Exact phrase search ---")
for d in r.json().get('response', {}).get('docs', []):
    print(d.get('identifier'), ":", d.get('title'))
