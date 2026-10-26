import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

query = "Muiron"
url = f"https://api.pop.culture.gouv.fr/search/joconde?query={urllib.parse.quote(query)}"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = json.load(resp)
        print('Total hits:', len(data) if isinstance(data, list) else data.get('total'))
        if isinstance(data, list):
            for item in data[:5]:
                print(item.get('TITR'), '|', item.get('AUTR'), '|', item.get('DOMN'))
        elif isinstance(data, dict):
            for item in data.get('hits', data.get('records', []))[:5]:
                print(item)
except Exception as e:
    print('Error:', e)
