import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import search_helper

searches = {
    'r194': ['Morland smugglers', 'Rowlandson smugglers', 'Smugglers beach 1800', 'Smugglers landing'],
    'r195': ['West India Docks 1800', 'London Docks 1800', 'East India Docks 1800', 'Thames shipping 1800'],
    'r196': ['Junot Lisbonne 1807', 'Junot Lisbon', 'French invasion of Portugal 1807', 'Junot Portugal'],
    'r197': ['Embarque familia real Portugal 1807', 'Transfer of the Portuguese Court to Brazil', 'Embarque da familia real'],
    'r200': ['Entrevue de Bayonne 1808', 'Abdication de Bayonne 1808', 'Bayonne Charles IV Napoleon', 'Bayonne 1808'],
    'r205': ['Guerrilla peninsular war', 'Guerra de la independencia guerrilla', 'Guerrilleros 1808', 'Goya Desastres de la guerra'],
    'r208': ['Peninsular War map', 'Peninsular War theatre map', 'Guerra de la Independencia mapa', 'Iberian Peninsula 1808 map'],
    'r211': ['Mort de Lannes Essling', 'Lannes blessé Essling', 'Boutigny mort de Lannes', 'Lannes Aspern'],
    'r215': ['Marie Louise Gerard', 'Marie Louise d Autriche Gerard', 'Portrait of Marie Louise of Austria Gerard'],
    'r218': ['Naissance du roi de Rome 1811', 'Fetes naissance roi de Rome', 'King of Rome birth 1811'],
    'r204': ['Goya Desastres de la guerra plate', 'Y no hay remedio Goya', 'Desastres de la guerra Prado'],
    'r212': ['Bataille de Wagram Horace Vernet', 'Horace Vernet Wagram', 'Battle of Wagram Versailles']
}

for tag, q_list in searches.items():
    print(f"\n=== {tag} ===")
    for q in q_list:
        res = search_helper.search(q, limit=5)
        print(f"Query: {q} ({len(res)} results)")
        for r in res[:2]:
            print(f"  {r['title']} ({r['width']}x{r['height']}) | {r['desc_url']}")
