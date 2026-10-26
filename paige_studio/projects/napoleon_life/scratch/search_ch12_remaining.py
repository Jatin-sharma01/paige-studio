import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import search_helper

searches = {
    'r219': ['Alexander I of Russia portrait', 'Alexander I Gerard', 'Alexander I Dawe', 'Tsar Alexander I 1810'],
    'r220': ['Crossing the Niemen 1812', 'Passage du Niemen 1812', 'Faber du Faur Niemen', 'Ubergang uber den Niemen 1812'],
    'r223': ['Faber du Faur Bivouac', 'Faber du Faur 1812', 'Bivouac Faber du Faur'],
    'r226': ['Russian peasants 1812', 'Guerilla Russia 1812', 'Scorched earth 1812 Russia', '1812 partisans Russia'],
    'r227': ['Faber du Faur road', 'Faber du Faur retreat', 'Faber du Faur horses', 'Retreat 1812 dead horses'],
    'r231': ['Moscow Kremlin 1812', 'View of Moscow 1812', 'Kremlin 1812 print', 'Vue de Moscou 1812'],
    'r232': ['Napoleon Poklonnaya Hill', 'Napoleon waiting for Moscow keys', 'Vereshchagin Napoleon Moscow', 'Napoleon at Moscow 1812'],
    'r238': ['Vereshchagin On the Great Road', 'Vereshchagin Bad News from France', 'Vereshchagin retreat', 'Night Bivouac of the Great Army'],
    'r239': ['Cossacks attack French 1812', 'Cossacks 1812', 'Kossacken 1812', 'Cossacks attacking baggage train'],
    'r240': ['Suchodolski Berezina', 'Battle of Berezina Suchodolski', 'Crossing of the Berezina painting', 'Passage de la Berezina'],
    'r241': ['Berezina crossing map', 'Battle of Berezina map', 'Passage de la Berezina carte'],
    'r242': ['Napoleon leaves the army 1812', 'Napoleon Smorgoni', 'Napoleon sled 1812', 'Depart de Napoleon 1812'],
    'r243': ['Conspiration de Malet', 'General Malet 1812', 'Malet conspiracy 1812'],
    'r244': ['Minard map 1869', 'Minard Napoleon Russia', 'Carte figurative Minard']
}

for tag, q_list in searches.items():
    print(f"\n=== {tag} ===")
    for q in q_list:
        res = search_helper.search(q, limit=5)
        print(f"Query: {q} ({len(res)} results)")
        for r in res[:2]:
            print(f"  {r['title']} ({r['width']}x{r['height']}) | {r['desc_url']}")
