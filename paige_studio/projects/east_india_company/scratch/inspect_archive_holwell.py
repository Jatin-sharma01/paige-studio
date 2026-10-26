import urllib.request
import json

url = 'https://archive.org/metadata/india.history.resource.347'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req) as resp:
        data = json.load(resp)
    print('Title:', data.get('metadata', {}).get('title'))
    print('Files count:', len(data.get('files', [])))
    for f in data.get('files', []):
        if 'jp2' in f.get('format', '').lower() or 'image' in f.get('format', '').lower():
            print(f.get('name'), f.get('format'))
except Exception as e:
    print('Error:', e)
