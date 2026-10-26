import requests, json, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

url = "https://archive.org/advancedsearch.php"
params = {
    'q': 'title:("Public General Statutes") AND (1873 OR "Thirty-Sixth")',
    'fl[]': 'identifier,title,year,downloads',
    'sort[]': 'downloads desc',
    'rows': 10,
    'output': 'json'
}
r = requests.get(url, params=params, headers=headers)
docs = r.json().get('response', {}).get('docs', [])
for d in docs:
    print(d.get('identifier'), d.get('title'), d.get('year'))
