import requests, json, sys

sys.stdout.reconfigure(encoding='utf-8')
headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

def search_ia_item(item_id, query):
    url = f"https://archive.org/advancedsearch.php"
    # Or search item metadata / files
    meta_url = f"https://archive.org/metadata/{item_id}"
    r = requests.get(meta_url, headers=headers)
    meta = r.json()
    files = meta.get('files', [])
    print("Files in", item_id)
    for f in files:
        name = f.get('name')
        if name.endswith('.xml') or name.endswith('.json') or 'scandata' in name:
            print(" ", name, f.get('size'))

search_ia_item('india.history.resource.92253', '')
