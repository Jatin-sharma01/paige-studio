import urllib.request
import json
import urllib.parse

def search_ycba(q):
    url = f"https://interactive.britishart.yale.edu/catalog?utf8=%E2%9C%93&q={urllib.parse.quote(q)}&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return json.loads(r.read().decode('utf-8'))
    except Exception as e:
        print(f"Error {q}: {e}")
        return None

# Also search using google/ddg via search_web
