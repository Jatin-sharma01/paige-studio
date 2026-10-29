"""Write assets/requests.json for Video 05 (one-off helper). Run from paige_studio/:  python -I projects/boomer_houses_housing/scratch/make_requests.py"""
import json
from pathlib import Path

SOURCES = [
    'Wikimedia Commons',
    'Library of Congress',
    'National Archives (NARA)',
    'FRASER (St. Louis Fed)',
    'Presidential libraries (FDR, LBJ, Reagan)',
    'US government sites (HUD, Census, Treasury, Federal Reserve, congress.gov, govinfo.gov)',
    'Smithsonian Open Access',
    'Internet Archive (pre-1930 works)',
]

# (name, need, chapter, use, search terms)
R = [
    # cold open, ch 0
    ('suburban_street_aerial_modern', 'Aerial view of a US suburban street of detached houses, daytime, clean wide photo', '0', 'image', ['suburban houses aerial photo Wikimedia Commons', 'US Geological Survey aerial suburb']),
    ('for_sale_sign_house_photo', 'A for-sale sign in front of an ordinary US house, no readable agent brand', '0', 'image', ['for sale sign house Wikimedia Commons CC0', 'house for sale sign lawn']),
    ('older_couple_front_porch_photo', 'An older couple on the porch of their own house (US government or CC photo)', '0', 'image', ['older couple house porch National Institute on Aging', 'elderly couple home photo Wikimedia Commons']),
    ('young_adults_apartment_photo', 'Young adults in a rented apartment or looking at a listing on a laptop, no brand names', '0', 'image', ['young couple apartment Wikimedia Commons', 'renters moving boxes apartment photo']),
    # ch 1
    ('nyc_tenement_street_1900s', 'A crowded New York tenement street or courtyard, early 1900s photograph', '1', 'image', ['Library of Congress tenement New York 1900s Lewis Hine', 'Jacob Riis tenement photograph']),
    ('nyc_tall_building_1915_equitable', 'The Equitable Building, New York, 1915 or 1916, street-level photo showing its bulk', '1', 'image', ['Equitable Building 1915 New York photograph Library of Congress', 'Equitable Building shadow 1916']),
    ('nyc_zoning_resolution_1916_document', 'Cover or first page of the 1916 New York City Building Zone Resolution', '1', 'document', ['1916 Building Zone Resolution New York City archive.org', 'New York City zoning resolution 1916 full text']),
    ('nyc_zoning_map_1916', 'The 1916 New York City zoning map or a height-district diagram', '1', 'map', ['1916 New York zoning map Wikimedia Commons', 'Building Zone Plan New York 1916 map']),
    ('house_for_sale_1920s_photo', 'A 1920s American house under construction or for sale', '1', 'image', ['1920s house construction Library of Congress', '1920s bungalow new house photograph']),
    ('depression_foreclosure_auction_photo', 'A foreclosure sale or farm auction during the Depression, 1930s', '1', 'image', ['Library of Congress 1930s foreclosure auction FSA photograph', 'Great Depression farm foreclosure auction photo']),
    ('depression_family_evicted_photo', 'A family with belongings on the street after eviction, 1930s', '1', 'image', ['Library of Congress 1930s eviction furniture street FSA', 'Great Depression eviction photograph']),
    ('green_wachter_mortgage_paper_page', 'First page of Green and Wachter, The American Mortgage in Historical and International Context (Journal of Economic Perspectives, 2005)', '1', 'document', ['Green Wachter American Mortgage Historical International Context pdf', 'Philadelphia Fed Green Wachter housing finance']),
    # ch 2
    ('euclid_ohio_1920s_map', 'Map of the village of Euclid, Ohio, 1920s or the Cleveland area map of that time', '2', 'map', ['Euclid Ohio 1920s map Library of Congress', 'Euclid Ohio zoning map 1922 Wikimedia Commons']),
    ('euclid_zoning_ordinance_map', 'The zoning district map from the 1922 Euclid ordinance', '2', 'map', ['Euclid v. Ambler zoning map exhibit', 'Village of Euclid zoning map 1923']),
    ('euclid_v_ambler_opinion_document', 'First page of the Supreme Court opinion, Village of Euclid v. Ambler Realty Co., 272 U.S. 365 (1926)', '2', 'document', ['272 U.S. 365 opinion supremecourt.gov', 'Euclid v. Ambler Realty Justia OR Cornell opinion text']),
    ('justice_george_sutherland_portrait', 'Official portrait of Justice George Sutherland (Supreme Court or Library of Congress)', '2', 'image', ['George Sutherland portrait Library of Congress', 'George Sutherland Supreme Court official portrait']),
    ('single_family_neighborhood_1920s_photo', 'A 1920s American street of detached single-family houses', '2', 'image', ['1920s suburban street detached houses Library of Congress', 'residential street 1920s photograph']),
    ('apartment_house_1920s_photo', 'An early 1920s American apartment house exterior', '2', 'image', ['1920s apartment building Chicago OR Cleveland Library of Congress', 'apartment house 1925 photograph']),
    ('cui_paper_first_page', 'First page of Tianfang Cui, The Emergence of Exclusionary Zoning Across American Cities (2023)', '2', 'document', ['Tianfang Cui exclusionary zoning minimum lot size paper pdf', 'NBER conference paper Cui lot size']),
    # ch 3
    ('national_housing_act_1934_document', 'First page and the Section 203 page of the National Housing Act of June 27, 1934 (48 Stat. 1246)', '3', 'document', ['National Housing Act 1934 FRASER pdf', 'Public 479 73rd Congress National Housing Act']),
    ('fdr_signing_national_housing_act_1934', 'Franklin Roosevelt at his desk in June 1934, official photo (FDR Library or NARA)', '3', 'image', ['Roosevelt signing 1934 FDR Library photograph', 'FDR 1934 White House desk photograph NARA']),
    ('fha_poster_1930s', 'A 1930s FHA or HOLC poster or advertisement for home loans', '3', 'image', ['FHA poster 1930s Library of Congress', 'Home Owners Loan Corporation poster National Archives']),
    ('holc_map_national_archives', 'An original 1930s HOLC residential security map from the National Archives (public domain scan)', '3', 'map', ['HOLC residential security map National Archives Cleveland OR Philadelphia 1936', 'Home Owners Loan Corporation map NARA scan']),
    ('fha_underwriting_manual_page', 'A page of the 1936 FHA Underwriting Manual', '3', 'document', ['FHA Underwriting Manual 1936 archive.org', 'Federal Housing Administration Underwriting Manual 1938 pdf']),
    ('fishback_nber_redlining_page', 'First page of NBER Working Paper 29244, New Evidence on Redlining by Federal Housing Programs in the 1930s', '3', 'document', ['NBER w29244 pdf', 'Fishback Rose Snowden Storrs redlining NBER']),
    # ch 4
    ('gi_bill_signing_1944', 'Franklin Roosevelt signing the Servicemen\'s Readjustment Act (GI Bill), June 1944, official photo', '4', 'image', ['GI Bill signing 1944 FDR Library photograph', 'Servicemen\'s Readjustment Act signing photograph NARA']),
    ('lakewood_california_aerial_1950s', 'Aerial photograph of Lakewood, California, early 1950s, rows of new houses', '4', 'image', ['Lakewood California aerial 1950s Library of Congress OR city of Lakewood', 'Lakewood Park 1950 houses aerial photograph']),
    ('lakewood_assembly_line_houses_1950', 'Lakewood Park houses being built, 1950 or 1951', '4', 'image', ['Lakewood Park construction 1950 photograph', 'tract house construction 1950 California Library of Congress']),
    ('lakewood_story_city_history_page', 'Page from the City of Lakewood history, Chapter 2: City of Tomorrow (document view)', '4', 'document', ['Lakewood Story City of Tomorrow lakewoodca.gov']),
    ('levittown_aerial_1950s', 'Aerial photograph of Levittown, Long Island, 1940s or 1950s (public domain)', '4', 'image', ['Levittown aerial photograph Library of Congress', 'Levittown Long Island 1948 aerial Wikimedia Commons public domain']),
    ('shelley_v_kraemer_opinion_document', 'First page of the Supreme Court opinion, Shelley v. Kraemer, 334 U.S. 1 (1948)', '4', 'document', ['334 U.S. 1 opinion supremecourt.gov', 'Shelley v. Kraemer opinion text']),
    ('fair_housing_act_signing_1968', 'Lyndon Johnson signing the Civil Rights Act of 1968, April 11, 1968, official LBJ Library photo', '4', 'image', ['Johnson signs Civil Rights Act 1968 LBJ Library Okamoto', 'Fair Housing Act signing photograph LBJ Library']),
    ('postwar_family_new_house_1950s', 'A 1950s American family outside a new tract house', '4', 'image', ['1950s family new suburban house Library of Congress', '1950s suburban family tract house photograph']),
    # ch 5
    ('reagan_signs_garn_st_germain_1982', 'Ronald Reagan signing the Garn-St Germain Depository Institutions Act, October 15, 1982, Reagan Library photo', '5', 'image', ['Reagan signing Garn-St Germain 1982 Reagan Library photograph', 'Reagan Garn St Germain Depository Institutions Act signing']),
    ('mortgage_rate_sign_1981_photo', 'A 1981 photo of a bank or newspaper showing very high mortgage rates, or a 1981 house for sale', '5', 'image', ['1981 high interest rates housing photograph', 'Library of Congress 1981 mortgage rates']),
    ('foreclosure_sign_house_2008', 'A foreclosure sign in front of a house, 2008 to 2010 (US government or CC photo)', '5', 'image', ['foreclosure sign house 2009 Wikimedia Commons', 'HUD foreclosure photograph 2009']),
    ('empty_subdivision_2009_photo', 'An unfinished or empty subdivision, 2008 to 2010', '5', 'image', ['unfinished subdivision 2009 photograph Wikimedia Commons', 'empty new homes foreclosure crisis aerial']),
    ('federal_reserve_building_photo', 'The Marriner S. Eccles Federal Reserve Board building, Washington, daytime', '5', 'image', ['Federal Reserve Board building Washington photograph federalreserve.gov', 'Eccles Building Wikimedia Commons']),
    # ch 6-7
    ('house_closing_documents_photo', 'Hands signing mortgage closing documents at a table, no brands (CC0 or US government)', '6', 'image', ['signing mortgage documents photograph Wikimedia Commons CC0', 'home closing signing photograph']),
    ('california_prop13_ballot_pamphlet_1978', 'California Proposition 13, June 1978: the ballot pamphlet page or official text', '7', 'document', ['Proposition 13 1978 voter pamphlet California', 'California Secretary of State Proposition 13 1978 text']),
    ('california_suburb_aerial', 'Aerial photo of a California suburb with older houses and mature trees', '7', 'image', ['California suburb aerial Wikimedia Commons', 'Los Angeles suburb aerial photograph CC']),
    ('nber_prop13_digest_page', 'The NBER Digest page, April 2005, The Lock-in Effect of California\'s Proposition 13', '7', 'document', ['NBER digest April 2005 lock-in effect Proposition 13']),
    # ch 8
    ('road_to_housing_act_text', 'First page of the enrolled bill H.R. 6644, 21st Century ROAD to Housing Act (govinfo.gov)', '8', 'document', ['BILLS-119hr6644enr govinfo', 'H.R. 6644 21st Century ROAD to Housing Act enrolled']),
    ('road_act_section_1001_text', 'Section 1001, Homes are for people, not corporations: the page with the 350-home definition', '8', 'document', ['H.R. 6644 section 1001 Homes are for people not corporations text']),
    ('us_capitol_dome_photo', 'The US Capitol, daytime, clean wide photo (reuse from the midterms project if licence log allows)', '8', 'image', ['US Capitol building photo Architect of the Capitol']),
    ('rental_houses_row_aerial', 'A row of identical single-family rental houses in a new development, aerial or street view (CC or US government)', '8', 'image', ['build to rent single-family neighborhood aerial Wikimedia Commons', 'new subdivision identical houses aerial']),
    ('treasury_building_photo', 'The US Treasury Building, Washington, daytime', '8', 'image', ['US Treasury Building photograph Wikimedia Commons', 'Treasury Department building Washington']),
    # ch 9-10
    ('apartment_complex_exterior_modern', 'A modern American apartment complex exterior (CC or US government)', '9', 'image', ['apartment complex Wikimedia Commons CC BY', 'apartment building United States photo']),
    ('minneapolis_residential_street_photo', 'A residential street in Minneapolis with a duplex or triplex among single-family houses', '10', 'image', ['Minneapolis duplex triplex street photograph Wikimedia Commons', 'Minneapolis residential neighborhood CC BY']),
    ('oregon_duplex_fourplex_photo', 'A duplex or fourplex in an Oregon city that fits a residential street', '10', 'image', ['Oregon duplex fourplex middle housing photograph', 'Portland Oregon fourplex photograph Wikimedia Commons']),
    ('gu_munro_minneapolis_paper_page', 'First page of Gu and Munro, Zoning Reforms and Housing Affordability: Evidence from the Minneapolis 2040 Plan (2025)', '10', 'document', ['Gu Munro Zoning Reforms Housing Affordability Minneapolis 2040 pdf']),
    ('tokyo_residential_street_photo', 'A residential street in Tokyo with mixed houses, small shops and apartment buildings (CC)', '10', 'image', ['Tokyo residential street mixed use Wikimedia Commons CC BY', 'Tokyo neighborhood houses shops photo']),
    # ch 11
    ('older_homeowner_kitchen_photo', 'An older homeowner at a kitchen table, US government or CC photo', '11', 'image', ['older adult kitchen table home photo National Institute on Aging', 'senior at home photograph Wikimedia Commons']),
    ('nursing_home_hallway_photo', 'A nursing home hallway or room, no identifiable residents (US government or CC)', '11', 'image', ['nursing home hallway photograph Wikimedia Commons', 'CDC nursing home photograph']),
    ('medicaid_statute_1396p_page', 'The text of 42 U.S.C. 1396p(b), Adjustment or recovery of medical assistance (govinfo or Cornell LII view)', '11', 'document', ['42 USC 1396p estate recovery text uscode.house.gov']),
    ('siblings_house_inheritance_photo', 'Adults sorting papers or boxes in a family kitchen or living room, no brands', '11', 'image', ['adults sorting family belongings house photograph CC', 'clearing out parents house photograph']),
    ('census_hvs_release_page', 'First page of the Census Bureau Quarterly Residential Vacancies and Homeownership release, Q2 2026 (CB26-116)', '11', 'document', ['Census Bureau CB26-116 homeownership second quarter 2026']),
]

reqs = []
for i, (name, need, ch, use, search) in enumerate(R, 1):
    reqs.append({
        'id': f'r{i:03d}', 'name': name, 'need': need, 'scene': 'general', 'chapter': ch, 'use': use,
        'why': 'Video 05 (housing): the narration needs this picture',
        'search': search, 'sources': SOURCES, 'status': 'open',
    })
out = Path('projects/boomer_houses_housing/assets/requests.json')
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps({'requests': reqs}, indent=2), encoding='utf8')
print(len(reqs), 'requests ->', out)
