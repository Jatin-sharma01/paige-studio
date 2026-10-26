import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import search_helper

searches = {
    'r150': ['Marechaux Empire', 'Promus marechaux 1804', 'Marechaux Napoleon', 'Portraits des marechaux'],
    'r156': ['Detaille grenadier', 'Raffet grenadier', 'Bellange grenadier', 'Infanterie de ligne 1807'],
    'r157': ['Karl Mack von Leiberich', 'Mack von Leiberich', 'Karl Mack'],
    'r164': ['Austerlitz Lejeune', 'Bataille d Austerlitz Lejeune', 'Bataille d Austerlitz Gerard', 'Vernet Austerlitz'],
    'r168': ['Bivouac d Austerlitz', 'Soleil d Austerlitz', 'Veille d Austerlitz'],
    'r169': ['Austerlitz etangs', 'Austerlitz lac', 'Bataille d Austerlitz 1805', 'Austerlitz glace']
}

for tag, q_list in searches.items():
    print(f"\n=== {tag} ===")
    for q in q_list:
        res = search_helper.search(q, limit=5)
        print(f"Query: {q} ({len(res)} results)")
        for r in res[:3]:
            print(f"  {r['title']} ({r['width']}x{r['height']}) | {r['desc_url']}")
