import urllib.request
import json

url = 'https://archive.org/metadata/dawnofbritishtra00stevuoft'
d = json.loads(urllib.request.urlopen(url).read().decode('utf-8'))
for f in d.get('files', []):
    name = f.get('name', '')
    if any(ext in name for ext in ['.pdf', 'single_page']):
        print(f"{name} ({f.get('size')} bytes)")
