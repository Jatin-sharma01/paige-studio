"""Download all 18 assets for 'ch02 pepper and a monopoly'."""
import argparse
import sys
from pathlib import Path

STUDIO_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(STUDIO_ROOT))
sys.path.insert(0, str(STUDIO_ROOT / 'agents' / 'downloader'))

import fetch

CH02_ASSETS = [
    {
        'id': 'r029',
        'name': 'pepper_harvest_linschoten',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:031_R%C3%A9colte_de_poivre_Inde.jpg',
        'shows': 'Illuminated medieval manuscript painting depicting the harvest and gathering of black pepper on the Malabar Coast of India, from the Livre des Merveilles, BnF.'
    },
    {
        'id': 'r030',
        'name': 'linschoten_goa_spice_market',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:A_ilha_e_cidade_de_Goa_metropolitana_da_India_e_partes_orientais_que_esta_en_15_graos_da_banda_do_norte.jpg',
        'shows': 'Jan Huyghen van Linschoten monumental panoramic view and map of the city and market of Goa, published in his 1596 Itinerario.'
    },
    {
        'id': 'r031',
        'name': 'portuguese_carrack_print',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Portuguese_Carracks_off_a_Rocky_Coast_RMG_BHC0705.tiff',
        'shows': 'Sixteenth-century Portuguese carracks (naus) of the Carreira da India under full sail off a rocky coastline, circle of Joachim Patinir, Royal Museums Greenwich.'
    },
    {
        'id': 'r032',
        'name': 'venice_rialto_1500s',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Frans_Hogenberg,_Venetia_(FL37781929_2370027).jpg',
        'shows': 'Panoramic bird-eye view of Venice showing merchant shipping in the lagoon and the Rialto trade district, by Frans Hogenberg and Georg Braun (1572).'
    },
    {
        'id': 'r033',
        'name': 'map_spice_islands_moluccas_blaeu',
        'kind': 'map',
        'url': 'https://commons.wikimedia.org/wiki/File:Moluccae_Insulae_Celeberrimae_RMG_F0226.tiff',
        'shows': 'Willem Blaeu Dutch maritime map Moluccae Insulae Celeberrimae showing Ternate, Tidore, and the Spice Islands of the East Indies, Royal Museums Greenwich.'
    },
    {
        'id': 'r034',
        'name': 'dutch_first_fleet_bantam_1596',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:AMH-6609-KB_Bird%27s_eye_view_of_the_roadstead_at_Bantam_with_De_Houtman%27s_fleet.jpg',
        'shows': 'Bird-eye view of the Dutch fleet of Cornelis de Houtman anchored in the roadstead of Bantam, Java, in 1596.'
    },
    {
        'id': 'r035',
        'name': 'elizabeth_i_armada_portrait',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Elizabeth_I_Armada_Portrait_British_School.jpg',
        'shows': 'Queen Elizabeth I in the Armada Portrait (c. 1588), with her hand resting on the terrestrial globe and English naval galleons visible in the background.'
    },
    {
        'id': 'r036',
        'name': 'eic_royal_charter_1600',
        'kind': 'document',
        'url': 'https://archive.org/download/cu31924024059085/page/n23_w1600.jpg',
        'source': 'https://archive.org/details/cu31924024059085',
        'license': 'public-domain',
        'shows': 'The opening text of the Royal Charter granted by Queen Elizabeth on 31 December 1600 incorporating the Governor and Company of Merchants of London trading into the East Indies.'
    },
    {
        'id': 'r037',
        'name': 'thomas_smythe_portrait',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Sir_Thomas_Smythe.jpg',
        'shows': 'Contemporary 1616 engraved portrait of Sir Thomas Smythe, first Governor of the East India Company, by Simon de Passe.'
    },
    {
        'id': 'r038',
        'name': 'james_lancaster_portrait',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Sir_James_Lancaster,_1554-5-1618_RMG_BHC2828.tiff',
        'shows': 'Portrait of navigator Sir James Lancaster, commander of the first East India Company fleet to Aceh and Bantam in 1601, Royal Museums Greenwich.'
    },
    {
        'id': 'r039',
        'name': 'elizabethan_galleon_painting',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:English_Ships_and_the_Spanish_Armada,_August_1588_RMG_BHC0262.jpg',
        'shows': 'English Elizabethan galleons under full sail flying the Cross of St George, contemporary marine painting in the Royal Museums Greenwich.'
    },
    {
        'id': 'r040',
        'name': 'bantam_java_1600s_view',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Hollandse_schepen_bij_Bantam_aangevallen_door_lokale_bevolking,_ca._1600_Gevegt_bij_Bantam_(titel_op_object),_RP-P-1905-5801.jpg',
        'shows': 'The harbor and settlement of Bantam, Java, with Dutch and local vessels off the coast around 1600, Rijksmuseum.'
    },
    {
        'id': 'r041',
        'name': 'london_1600_visscher_view',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:London_panorama,_1616b.jpg',
        'shows': 'Claes Van Visscher celebrated 1616 panorama of London, showing Old London Bridge, the Tower, and shipping on the River Thames.'
    },
    {
        'id': 'r042',
        'name': 'voc_headquarters_amsterdam',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Binnenplaats_van_het_Oost_Indisch_Huis_te_Amsterdam,_SK-C-1576.jpg',
        'shows': 'Courtyard of the Oost-Indisch Huis (headquarters of the Dutch East India Company) in Amsterdam, seventeenth-century painting in the Rijksmuseum.'
    },
    {
        'id': 'r043',
        'name': 'voc_ships_vroom_painting',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:De_terugkomst_in_Amsterdam_van_de_tweede_expeditie_naar_Oost-Indi%C3%AB,_Hendrik_Cornelisz_Vroom,_1599,_Rijksmuseum_SK-A-2858.jpg',
        'shows': 'Hendrik Cornelisz Vroom masterpiece depicting the return to Amsterdam of the second Dutch expedition to the East Indies in 1599, Rijksmuseum.'
    },
    {
        'id': 'r044',
        'name': 'voc_logo_flag_1600s',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:VOC_flag_(Amsterdam).JPG',
        'shows': 'Flag of the Dutch East India Company displaying the VOC monogram with the Amsterdam chamber letter A.'
    },
    {
        'id': 'r045',
        'name': 'joint_stock_subscription_list_1599',
        'kind': 'document',
        'url': 'https://archive.org/download/dawnofbritishtra00stevuoft/page/n35_w1600.jpg',
        'source': 'https://archive.org/details/dawnofbritishtra00stevuoft',
        'license': 'public-domain',
        'shows': 'The first page of the Court Minutes of 22 September 1599 at Founders Hall, recording the original subscribers and share sums for the first East India Company voyage.'
    },
    {
        'id': 'r046',
        'name': 'pepper_sacks_loading_ship_dutch',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Bazaar_van_Bantam,_1596,_RP-P-OB-80.246.jpg',
        'shows': 'The busy open-air pepper market and trading bazaar at Bantam, Java, with merchants and sacks of spices, engraved in 1596, Rijksmuseum.'
    }
]

def main():
    print("Downloading 18 'ch02' assets...")
    for item in CH02_ASSETS:
        print(f"\nProcessing {item['id']}: {item['name']} ({item['kind']})")
        ns = argparse.Namespace(
            cmd='get',
            project='east_india_company',
            url=item['url'],
            name=item['name'],
            kind=item['kind'],
            title=None,
            shows=item['shows'],
            source=item.get('source'),
            license=item.get('license'),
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
