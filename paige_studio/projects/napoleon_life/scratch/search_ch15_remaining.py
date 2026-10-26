import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import search_helper

searches = {
    'r308': ['Napoleon Longwood garden', 'Napoleon a Sainte-Helene tableau', 'Napoleon Saint Helena painting', 'Napoleon a Longwood'],
    'r309': ['Napoleon dictant ses memoires', 'Napoleon Las Cases Sainte-Helene', 'Napoleon dictant Las Cases', 'Las Cases Memorial'],
    'r310': ['Memorial de Sainte-Helene 1823', 'Memorial de Sainte-Helene Las Cases', 'Memorial de Sainte-Helene titre'],
    'r313': ['Tombeau de Napoleon Sainte-Helene', 'Napoleon tomb Saint Helena', 'Vallee du Tombeau Sainte-Helene', 'Geranium Valley Saint Helena'],
    'r314': ['Retour des cendres cortege 1840', 'Retour des cendres Champs-Elysees 1840', 'Char funebre retour des cendres', 'Retour des cendres 1840'],
    'r318': ['La Revue nocturne Raffet', 'Raffet le reveil', 'Apotheose de Napoleon Raffet', 'Charlet legende napoleonienne'],
    'r319': ['Gillray Corsican', 'Corsican ogre Gillray', 'Corsican pest Gillray', 'The Corsican Monster'],
    'r320': ['Mort de Napoleon Sainte-Helene gravure', 'Derniers moments de Napoleon', 'Napoleon Bertrand Montholon mort', 'Mort de Napoleon entouré'],
    'r321': ['Drapeau du 1er Empire', 'Aigle du 1er Empire', 'Drapeau français 1804', 'Drapeau impérial français 1804']
}

for tag, q_list in searches.items():
    print(f"\n=== {tag} ===")
    for q in q_list:
        res = search_helper.search(q, limit=5)
        print(f"Query: {q} ({len(res)} results)")
        for r in res[:2]:
            print(f"  {r['title']} ({r['width']}x{r['height']}) | {r['desc_url']}")
