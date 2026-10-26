import requests, json, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

def search_ia(query):
    print(f"=== IA Search: {query} ===")
    url = 'https://archive.org/advancedsearch.php'
    params = {
        'q': query,
        'fl[]': 'identifier,title,year,mediatype',
        'rows': 5,
        'output': 'json'
    }
    r = requests.get(url, params=params, headers=headers)
    docs = r.json().get('response', {}).get('docs', [])
    for d in docs:
        print(f"  {d.get('identifier')}: {d.get('title')} ({d.get('year')})")

search_ia('title:("Public General Statutes" OR "Statutes of the United Kingdom") AND year:1873')
search_ia('title:("East India Stock Dividend Redemption")')
search_ia('title:("Illustrated London News") AND year:1858')
search_ia('title:("Proclamation by the Queen in Council") AND year:1858')
search_ia('"Proclamation by the Queen in Council" AND "Princes, Chiefs"')
