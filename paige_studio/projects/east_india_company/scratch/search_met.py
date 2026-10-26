import urllib.request
import urllib.parse
import json

def search_met(q):
    url = f"https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&q={urllib.parse.quote(q)}"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode('utf-8'))
            ids = data.get('objectIDs', [])
            print(f"Met search '{q}': {len(ids)} results")
            return ids[:15]
    except Exception as e:
        print(f"Error {q}: {e}")
        return []

def get_met_obj(obj_id):
    url = f"https://collectionapi.metmuseum.org/public/collection/v1/objects/{obj_id}"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return json.loads(r.read().decode('utf-8'))
    except Exception as e:
        return None

ids = search_met("Company School India")
for oid in ids[:8]:
    obj = get_met_obj(oid)
    if obj:
        print(f"[{oid}] {obj.get('title')} | {obj.get('objectDate')}")
        print(f"  Primary: {obj.get('primaryImageSmall')}")

ids_harvest = search_met("India harvest painting")
for oid in ids_harvest[:8]:
    obj = get_met_obj(oid)
    if obj:
        print(f"[{oid}] {obj.get('title')} | {obj.get('objectDate')}")
