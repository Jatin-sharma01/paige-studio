import requests, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

url = "https://archive.org/advancedsearch.php"
params = {
    'q': 'title:("Illustrated London News") AND (year:1858 OR year:1859)',
    'fl[]': 'identifier,title,year',
    'rows': 20,
    'output': 'json'
}
r = requests.get(url, params=params, headers=headers)
for d in r.json().get('response', {}).get('docs', []):
    print(d.get('identifier'), d.get('title'))
