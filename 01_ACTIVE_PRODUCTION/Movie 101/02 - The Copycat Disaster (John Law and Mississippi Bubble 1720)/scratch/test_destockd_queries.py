import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

queries = [
    'Versailles palace gardens',
    'soldiers in mud ragged',
    'dockworkers shipyard harbor',
    'candlelight cards dice tavern',
    'goldsmith workshop furnace',
    'foggy dawn duel silhouette',
    'prison escape river fog',
    'coin minting molten metal',
    'swamp cypress moss misty water',
    'crowd riot street chaos',
    'palace iron gates crowd'
]

for q in queries:
    url = f'https://destockd.com/api/search?q={urllib.parse.quote(q)}&page=1'
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            results = data.get('results', [])
            if results:
                r0 = results[0]
                print(f"{q[:32]:32} -> {r0['film'][:25]} | {r0['shot']} (score: {r0.get('score', 0):.3f})")
            else:
                print(f"{q[:32]:32} -> NO RESULTS")
    except Exception as e:
        print(f"{q[:32]:32} -> ERROR: {e}")
