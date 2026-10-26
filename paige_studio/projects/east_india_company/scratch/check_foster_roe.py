import urllib.request
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

USER_AGENT = 'EastIndiaCompanyDocProject/1.0 (contact: user@example.com)'

url = "https://archive.org/metadata/embassysirthoma03roegoog/files"
req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
try:
    res = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))
    for f in res.get('result', []):
        if 'scandata' in f['name'] or 'item' in f['name']:
            print(f['name'])
except Exception as e:
    print(e)
