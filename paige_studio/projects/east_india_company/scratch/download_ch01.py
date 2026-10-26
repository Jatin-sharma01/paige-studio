"""Download all 12 assets for 'ch01 company with an army'."""
import argparse
import sys
from pathlib import Path

STUDIO_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(STUDIO_ROOT))
sys.path.insert(0, str(STUDIO_ROOT / 'agents' / 'downloader'))

import fetch

CH01_ASSETS = [
    {
        'id': 'r017',
        'name': 'battle_of_delhi_1803_print',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:The_Battle_of_Delhi%2C_1803.jpg',
        'shows': 'Plan and contemporary engraving of the Battle of Delhi fought on 11 September 1803 between General Gerard Lake and the Maratha forces under Louis Bourquien, published by J. Stockdale in 1804.'
    },
    {
        'id': 'r018',
        'name': 'gerard_lake_portrait',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:General_Gerard,_Viscount_Lake_of_Delhi.jpg',
        'shows': 'Portrait of General Gerard Lake, 1st Viscount Lake, commander-in-chief in India during the Second Anglo-Maratha War.'
    },
    {
        'id': 'r019',
        'name': 'lake_shah_alam_delhi_1803',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Diwan-i-Khas,_Red_Fort,_Delhi_with_red_awnings_or_shamianas,_in_1817.jpg',
        'shows': 'The Diwan-i-Khas in the Red Fort at Delhi, where the blind emperor Shah Alam II granted audience to General Lake in September 1803, painted in 1817.'
    },
    {
        'id': 'r020',
        'name': 'shah_alam_ii_portrait',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Shah_Alam_II_(1759-1806),_the_blind_mughal_Emperor,_seated_on_a_golden_throne..jpg',
        'shows': 'Portrait of the Mughal emperor Shah Alam II, seated on a golden throne in royal robes, painted during his later reign.'
    },
    {
        'id': 'r021',
        'name': 'red_fort_delhi_early_1800s',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Painting_of_the_eastern_face_of_the_Red_Fort_in_Delhi,_1800_(F07-08-1).jpg',
        'shows': 'Panoramic painting of the eastern riverside face and walls of the Red Fort in Delhi, c. 1800.'
    },
    {
        'id': 'r022',
        'name': 'richard_wellesley_portrait',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Richard_Wellesley.jpeg',
        'shows': 'Portrait of Richard Colley Wellesley, 1st Marquess Wellesley, Governor-General of India (1798-1805), by John Hoppner.'
    },
    {
        'id': 'r023',
        'name': 'arthur_wellesley_assaye_painting',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Col_Wellesley_leading_the_78th_Regiment_at_Assaye.jpg',
        'shows': 'Major-General Arthur Wellesley leading the 78th Highlanders in the assault against the Marathas at the Battle of Assaye, 23 September 1803.'
    },
    {
        'id': 'r024',
        'name': 'robert_clive_dance_portrait',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Robert_Clive,_1st_Baron_Clive_by_Nathaniel_Dance,_(later_Sir_Nathaniel_Dance-Holland,_Bt).jpg',
        'shows': 'Portrait of Robert Clive, 1st Baron Clive of Plassey, by Nathaniel Dance, c. 1770, in the National Portrait Gallery, London.'
    },
    {
        'id': 'r025',
        'name': 'clive_mir_jafar_after_plassey_hayman',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Robert_Clive,_1st_Baron_Clive,_Mir_Jafar_and_his_son_Mir_Miran,_with_a_number_of_attendants,_after_the_Battle_of_Plassey,_1757.jpg',
        'shows': 'Robert Clive meeting Nawab Mir Jafar and his son Miran after the Battle of Plassey (1757), painted by Francis Hayman in 1760.'
    },
    {
        'id': 'r026',
        'name': 'sepoy_infantry_company_army',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Two_sepoys_(soldiers)_in_British_uniform_(Wellcome_Collection,_583133i,_folio_27).jpg',
        'shows': 'Two East India Company sepoys of the Bengal Native Infantry in scarlet uniform and shako, Company School gouache painting, Wellcome Collection.'
    },
    {
        'id': 'r027',
        'name': 'company_artillery_india_1800s',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:A_large_painting_depicting_the_Battle_of_Condore_in_December_1758,_during_the_Third_Carnatic_War,_with_East_India_Company_troops_under_Colonel_Forde_engaged_against_French_troops_and_their_allies,_South_India,_19th_Century.jpg',
        'shows': 'East India Company infantry and field artillery in battle action under Colonel Forde in South India, nineteenth-century painting.'
    },
    {
        'id': 'r028',
        'name': 'pepper_peppercorns_plate',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Piper_nigrum_drawing_1832.jpg',
        'shows': 'Botanical plate and study of the black pepper plant (Piper nigrum) showing leaves, flowers, and peppercorns, engraved in 1832.'
    }
]

def main():
    print("Downloading 12 'ch01' assets...")
    for item in CH01_ASSETS:
        print(f"\nProcessing {item['id']}: {item['name']} ({item['kind']})")
        ns = argparse.Namespace(
            cmd='get',
            project='east_india_company',
            url=item['url'],
            name=item['name'],
            kind=item['kind'],
            title=None,
            shows=item['shows'],
            source=None,
            license=None,
            credit=None,
            request=item['id'],
            by='downloader'
        )
        try:
            fetch.cmd_get(ns)
        except Exception as e:
            print(f"  Error: {e}")

if __name__ == '__main__':
    main()
