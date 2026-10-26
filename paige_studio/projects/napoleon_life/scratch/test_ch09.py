import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import search_helper

queries = [
    ('r147', 'Napoleon se couronnant'),
    ('r150', 'Marechaux de l Empire'),
    ('r150', 'Tableau des Marechaux de France'),
    ('r150', 'Marshals of Napoleon'),
    ('r155', 'Camp de Boulogne, an XII'),
    ('r156', 'Infanterie de ligne 1805'),
    ('r156', 'Grande Armee 1805'),
    ('r156', 'Bellange soldat'),
    ('r157', 'Karl Freiherr Mack von Leiberich'),
    ('r157', 'General Mack'),
    ('r158', 'Thevenin Reddition Ulm'),
    ('r163', 'Battle of Austerlitz Situation 0900'),
    ('r164', 'Bataille d Austerlitz 2 decembre 1805 ND3000'),
    ('r168', 'Bivouac de Napoleon Austerlitz'),
    ('r168', 'Austerlitz Lejeune'),
    ('r169', 'Austerlitz etangs'),
    ('r169', 'Austerlitz lacs'),
    ('r169', 'Austerlitz Bagration'),
    ('r169', 'Austerlitz noyade')
]

for tag, q in queries:
    res = search_helper.search(q, limit=4)
    print(f"=== {tag}: {q} ({len(res)}) ===")
    for r in res[:2]:
        print(f"   {r['title']} ({r['width']}x{r['height']}) -> {r['desc_url']}")
