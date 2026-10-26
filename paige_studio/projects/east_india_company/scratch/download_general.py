"""Download all 16 assets for the 'general' chapter."""
import argparse
import json
import sys
from pathlib import Path

STUDIO_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(STUDIO_ROOT))
sys.path.insert(0, str(STUDIO_ROOT / 'agents' / 'downloader'))

import fetch

GENERAL_ASSETS = [
    {
        'id': 'r001',
        'name': 'eic_coat_of_arms_1600s',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Coat_of_Arm,_East_India_Company,_British_Empire,.jpg',
        'shows': 'The original coat of arms of the English East India Company from 1600 to 1709, featuring ships and the motto Deus indicat.'
    },
    {
        'id': 'r002',
        'name': 'eic_arms_later_1700s',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Dish_with_the_arms_of_the_East_India_Company,_c._1800_CE._Porcelain_decorated_in_overglaze_enamels_and_gilding._From_Jingdezhen,_China;_possibly_decorated_in_Canton_(Guangzhou)._Victoria_and_Albert_Museum,_London,_UK.jpg',
        'shows': 'The later coat of arms of the United East India Company with lion supporters, crest, and motto Auspicio Regis et Senatus Angliae, on a c.1800 armorial porcelain dish in the Victoria and Albert Museum.'
    },
    {
        'id': 'r003',
        'name': 'east_india_house_leadenhall_1800',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Gezicht_op_het_East_India_House,_te_Londen_Front_of_the_East_India_House,_Leadenhall_Street,_as_rebuilt_in_1796_(titel_op_object),_RP-P-2018-2132.jpg',
        'shows': 'The neoclassical facade of East India House in Leadenhall Street, London, as rebuilt in 1796, in an 1800 aquatint by Thomas Malton.'
    },
    {
        'id': 'r004',
        'name': 'east_india_house_court_room',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:India_House,_London_The_Sale_Room,_1808_with_an_auction_going_on).jpg',
        'shows': 'The Sale Room and Court of East India House in 1808, showing the directors and assembly during an auction, by Thomas Rowlandson and Augustus Pugin.'
    },
    {
        'id': 'r005',
        'name': 'east_indiaman_ship_painting',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:A_fleet_of_East_Indiamen_at_sea_RMG_BHC1097.tiff',
        'shows': 'A fleet of East Indiamen sailing in close formation across the ocean, painted by Nicholas Pocock in the late eighteenth century.'
    },
    {
        'id': 'r006',
        'name': 'east_indiamen_off_england_1700s',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Ships_laid_up_off_Blackwall_RMG_BHC1014.tiff',
        'shows': 'East Indiamen moored and laid up in the River Thames off Blackwall Yard, London, in an eighteenth-century marine painting.'
    },
    {
        'id': 'r007',
        'name': 'map_india_1750_political',
        'kind': 'map',
        'url': 'https://commons.wikimedia.org/wiki/File:Joppen_map-India_in_1751_published_1907_by_Longmans.jpg',
        'shows': 'Political map of India in 1751 showing the Mughal Empire decline, the expanding Maratha Empire, Nizam of Hyderabad, and early French and British coastal settlements.'
    },
    {
        'id': 'r008',
        'name': 'map_india_1765_company_territories',
        'kind': 'map',
        'url': 'https://commons.wikimedia.org/wiki/File:Political_maps_of_India_in_the_years_1765_and_1805,_published_in_the_%27Imperial_Gazetteer_of_India%27_(Vol._XXVI,_Atlas;_1931_revised_edition;_plate_no._28).jpg',
        'shows': 'Comparative political map of India showing East India Company territories in 1765 following the Treaty of Allahabad alongside 1805 expansions, from the Imperial Gazetteer of India.'
    },
    {
        'id': 'r009',
        'name': 'map_india_1805_company_rule',
        'kind': 'map',
        'url': 'https://commons.wikimedia.org/wiki/File:Political_maps_of_India_in_the_years_1765_and_1805,_published_in_the_%27Imperial_Gazetteer_of_India%27_(Vol._XXVI,_Atlas;_1931_revised_edition;_plate_no._28).jpg',
        'shows': 'Map of India in 1805 showing East India Company territories following the Second Anglo-Maratha War, from the Imperial Gazetteer of India.'
    },
    {
        'id': 'r010',
        'name': 'map_india_1857_company_rule',
        'kind': 'map',
        'url': 'https://commons.wikimedia.org/wiki/File:Political_maps_of_India_in_the_years_1837_and_1857,_published_in_the_%27Imperial_Gazetteer_of_India%27_(Vol._XXVI,_Atlas;_1931_revised_edition;_plate_no._29).jpg',
        'shows': 'Map of India on the eve of the 1857 rebellion, showing Company provinces and princely states under subsidiary alliances, from the Imperial Gazetteer of India.'
    },
    {
        'id': 'r011',
        'name': 'map_rennell_bengal_atlas_1779',
        'kind': 'map',
        'url': 'https://commons.wikimedia.org/wiki/File:1776_Rennell_-_Dury_Wall_Map_of_Bihar_and_Bengal,_India_-_Geographicus_-_BaharBengal-dury-1776.jpg',
        'shows': 'James Rennell and Andrew Dury monumental wall map of Bihar and Bengal (1776), surveyed for the East India Company.'
    },
    {
        'id': 'r012',
        'name': 'map_hindoostan_rennell_1782',
        'kind': 'map',
        'url': 'https://commons.wikimedia.org/wiki/File:Hindoostan_Rennell_1782.jpg',
        'shows': 'James Rennell monumental Map of Hindoostan, or the Mogul Empire (1782), dedicated to Sir Joseph Banks.'
    },
    {
        'id': 'r013',
        'name': 'map_indian_ocean_trade_routes_1600s',
        'kind': 'map',
        'url': 'https://commons.wikimedia.org/wiki/File:Van_Keulen-Nieuwe_Pascaert_van_Oost_Indien-1680-1735-1.jpg',
        'shows': 'Johannes van Keulen sea chart Nieuwe Pascaert van Oost Indien (1680-1735) showing the navigation route from the Cape of Good Hope across the Indian Ocean to India and the Spice Islands.'
    },
    {
        'id': 'r014',
        'name': 'company_stock_certificate',
        'kind': 'document',
        'url': 'https://commons.wikimedia.org/wiki/File:Bond_issued_by_the_Dutch_East_India_Company_printed_form_1622-1623.jpg',
        'shows': 'A printed East India Company bond from 1622-1623, one of the earliest surviving joint-stock company debt certificates.'
    },
    {
        'id': 'r015',
        'name': 'company_rupee_coin_arcot',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Coins_issued_by_East_India_Company_during_reign_of_Shah_Alam_II,_Indian_Museum,_Kolkata.jpg',
        'shows': 'Silver coins issued by the East India Company struck in the name of Mughal Emperor Shah Alam II, on display at the Indian Museum in Kolkata.'
    },
    {
        'id': 'r016',
        'name': 'indian_company_school_weaver',
        'kind': 'image',
        'url': 'https://commons.wikimedia.org/wiki/File:Indian_weaver_at_his_loom._Gouache_drawing._Wellcome_V0045300.jpg',
        'shows': 'A Company School gouache painting of an Indian weaver working at a ground loom, from the Wellcome Collection.'
    }
]

def main():
    print("Downloading 16 'general' assets...")
    for item in GENERAL_ASSETS:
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
