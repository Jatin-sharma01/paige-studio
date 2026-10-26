import urllib.request
import urllib.parse
import json

USER_AGENT = 'EastIndiaCompanyDocProject/1.0 (contact: user@example.com)'

url = "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=Wellcome%20rice%20Bengal&srnamespace=6&srlimit=20&format=json"
req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
with urllib.request.urlopen(req) as r:
    data = json.loads(r.read().decode('utf-8'))
    for x in data.get('query', {}).get('search', []):
        print(x['title'])
