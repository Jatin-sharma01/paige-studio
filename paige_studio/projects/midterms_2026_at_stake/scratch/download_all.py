import subprocess
import time
import json
from pathlib import Path

# Map of request_id -> (url, name, kind, shows)
DOWNLOADS = [
    (
        "r001",
        "https://commons.wikimedia.org/wiki/File:United_States_Capitol_-_west_front.jpg",
        "us_capitol_dome_photo",
        "image",
        "The west front and dome of the United States Capitol under a clear daytime sky."
    ),
    (
        "r002",
        "https://commons.wikimedia.org/wiki/File:Capitol_at_Dusk_2.jpg",
        "us_capitol_night_photo",
        "image",
        "The United States Capitol dome illuminated at dusk with the reflecting pool in the foreground."
    ),
    (
        "r003",
        "https://commons.wikimedia.org/wiki/File:Obama_Jobs_Speech_to_Joint_Session_of_Congress.jpg",
        "house_chamber_photo",
        "image",
        "Wide shot of the House of Representatives chamber in joint session with members of Congress assembled."
    ),
    (
        "r004",
        "https://commons.wikimedia.org/wiki/File:Senate_Chamber_LCCN2016847792.jpg",
        "senate_chamber_photo",
        "image",
        "Wide interior view of the United States Senate chamber showing desks and the rostrum."
    ),
    (
        "r005",
        "https://commons.wikimedia.org/wiki/File:Constitution_of_the_United_States_-_DPLA_-_9ca804144bd5965e992ae3528bc3c6a3_(page_1).jpg",
        "us_constitution_p1_nara",
        "document",
        "The original first page of the Constitution of the United States opening with We the People."
    ),
    (
        "r006",
        "https://commons.wikimedia.org/wiki/File:Amendment_to_the_Joint_Resolution_that_became_the_Seventeenth_Amendment_to_the_Constitution_providing_for_the_direct..._-_NARA_-_306272.tif",
        "seventeenth_amendment_text",
        "document",
        "National Archives scan of the enrolled Joint Resolution proposing the Seventeenth Amendment for direct election of Senators."
    ),
    (
        "r007",
        "https://commons.wikimedia.org/wiki/File:Constitution_of_the_United_States_-_DPLA_-_9ca804144bd5965e992ae3528bc3c6a3_(page_1).jpg",
        "constitution_article_i_section_4",
        "document",
        "First page of the United States Constitution containing the Elections Clause of Article I Section 4."
    ),
    (
        "r008",
        "https://commons.wikimedia.org/wiki/File:January_2025_Official_Vice_Presidential_Portrait_of_JD_Vance.jpg",
        "vp_jd_vance_portrait",
        "image",
        "Official photographic portrait of Vice President J. D. Vance wearing a dark suit and blue tie."
    ),
    (
        "r009",
        "https://commons.wikimedia.org/wiki/File:Franklin_D._Roosevelt_-_NARA_-_196713.jpg",
        "fdr_portrait_1930s",
        "image",
        "Official photographic portrait of President Franklin D. Roosevelt from the 1930s."
    ),
    (
        "r010",
        "https://commons.wikimedia.org/wiki/File:HarryTruman.jpg",
        "truman_portrait_1945",
        "image",
        "Official photographic presidential portrait of Harry S. Truman from the 1940s."
    ),
    (
        "r011",
        "https://commons.wikimedia.org/wiki/File:Dwight_D._Eisenhower,_official_photo_portrait,_May_29,_1959.jpg",
        "eisenhower_portrait_1950s",
        "image",
        "Official photographic color portrait of President Dwight D. Eisenhower taken in May 1959."
    ),
    (
        "r012",
        "https://commons.wikimedia.org/wiki/File:John_F_Kennedy.jpg",
        "jfk_portrait_1961",
        "image",
        "Official 1961 White House photographic portrait of President John F. Kennedy."
    ),
    (
        "r013",
        "https://commons.wikimedia.org/wiki/File:Lyndon_B._Johnson_1964_Official_White_House_Portrait_(black_and_white).jpg",
        "lbj_portrait_1964",
        "image",
        "Official 1964 White House photographic portrait of President Lyndon B. Johnson."
    ),
    (
        "r014",
        "https://commons.wikimedia.org/wiki/File:Nixon_Official_Presidential_Portrait,_07-08-1971.jpg",
        "nixon_portrait_1970s",
        "image",
        "Official photographic presidential portrait of Richard Nixon taken in July 1971."
    ),
    (
        "r015",
        "https://commons.wikimedia.org/wiki/File:Official_Portrait_of_President_Gerald_R._Ford_(1974)_(A0381-600).jpg",
        "ford_portrait_1974",
        "image",
        "Official White House color portrait of President Gerald R. Ford taken in August 1974."
    ),
    (
        "r016",
        "https://commons.wikimedia.org/wiki/File:Official_Portrait_of_President_Reagan_1981.jpg",
        "reagan_portrait_1981",
        "image",
        "Official 1981 White House photographic portrait of President Ronald Reagan."
    ),
    (
        "r017",
        "https://commons.wikimedia.org/wiki/File:Bill_Clinton_official.jpg",
        "clinton_portrait_1993",
        "image",
        "Official 1993 White House photographic portrait of President Bill Clinton."
    ),
    (
        "r018",
        "https://commons.wikimedia.org/wiki/File:George_W._Bush_2003_(4x5).png",
        "bush43_portrait_2003",
        "image",
        "Official 2003 White House photographic portrait of President George W. Bush."
    ),
    (
        "r019",
        "https://commons.wikimedia.org/wiki/File:Barack_H._Obama_(4x5).png",
        "obama_portrait_2009",
        "image",
        "Official 2009 White House photographic portrait of President Barack Obama by Pete Souza."
    ),
    (
        "r020",
        "https://commons.wikimedia.org/wiki/File:Donald_Trump_official_portrait.jpg",
        "trump_portrait_2017",
        "image",
        "Official 2017 presidential portrait of Donald Trump smiling in front of an American flag."
    ),
    (
        "r021",
        "https://commons.wikimedia.org/wiki/File:Joe_Biden_portrait_2021.jpg",
        "biden_portrait_2021",
        "image",
        "Official 2021 photographic portrait of President Joe Biden standing in the White House."
    ),
    (
        "r022",
        "https://commons.wikimedia.org/wiki/File:Official_Presidential_Portrait_of_President_Donald_J._Trump_(2025)_(3x4_close_cropped).jpg",
        "trump_portrait_2025",
        "image",
        "Official 2025 presidential portrait of Donald Trump."
    ),
    (
        "r023",
        "https://commons.wikimedia.org/wiki/File:Lange-MigrantMother02.jpg",
        "depression_breadline_1930s",
        "image",
        "Dorothea Lange's 1936 Farm Security Administration photograph of Florence Owens Thompson and her children in California."
    ),
    (
        "r024",
        "https://commons.wikimedia.org/wiki/File:National-Art-Week-poster.jpg",
        "new_deal_wpa_poster",
        "image",
        "A 1940 Works Progress Administration silkscreen poster promoting National Art Week."
    ),
    (
        "r025",
        "https://commons.wikimedia.org/wiki/File:President_Bill_Clinton_at_the_Rose_Garden_following_the_House_of_Representatives_Vote_on_Impeachment.jpg",
        "clinton_impeachment_1998",
        "image",
        "President Bill Clinton speaking in the Rose Garden with House members following the December 19, 1998 impeachment vote."
    ),
    (
        "r026",
        "https://commons.wikimedia.org/wiki/File:President_George_W._Bush_Visits_New_York.jpg",
        "bush_ground_zero_2001",
        "image",
        "President George W. Bush speaking through a bullhorn at Ground Zero on September 14, 2001."
    ),
    (
        "r027",
        "https://commons.wikimedia.org/wiki/File:Aerial_view_of_the_Pentagon_during_rescue_operations_post-September_11_attack.JPEG",
        "pentagon_september_11",
        "image",
        "Aerial view of damage and rescue operations at the Pentagon following the September 11, 2001 terrorist attack."
    ),
    (
        "r028",
        "https://commons.wikimedia.org/wiki/File:President_Richard_Nixon_Departing_the_White_House_on_the_Presidential_Helicopter_for_the_Last_Time_as_President_-_DPLA_-_009818e28eefe72aceb8d8fedfb633bf.jpg",
        "nixon_resignation_helicopter",
        "image",
        "President Richard Nixon giving a two-handed V-sign from the helicopter doorway as he departs the White House on August 9, 1974."
    ),
    (
        "r029",
        "https://commons.wikimedia.org/wiki/File:Newt_Gingrich_official_portrait.jpg",
        "gingrich_house_1995",
        "image",
        "Official House of Representatives portrait of Speaker Newt Gingrich from the mid-1990s."
    ),
    # r030 is left open: commercial news photos only, no government photo found
    (
        "r031",
        "https://commons.wikimedia.org/wiki/File:2010_State_of_the_Union.jpg",
        "obama_state_of_union_2010",
        "image",
        "President Barack Obama addressing a joint session of Congress at the 2010 State of the Union."
    ),
    (
        "r032",
        "https://commons.wikimedia.org/wiki/File:2019_State_of_the_Union_(46092930285).jpg",
        "trump_state_of_union_2019",
        "image",
        "President Donald Trump delivering the 2019 State of the Union address with Speaker Nancy Pelosi seated behind him."
    ),
    (
        "r033",
        "https://commons.wikimedia.org/wiki/File:Defense.gov_News_Photo_051115-A-4545F-008.jpg",
        "iraq_war_us_troops_2005",
        "image",
        "United States Army soldiers on patrol during combat operations in Iraq in November 2005."
    ),
    (
        "r034",
        "https://commons.wikimedia.org/wiki/File:US_Supreme_Court_-_corrected.jpg",
        "supreme_court_building_photo",
        "image",
        "Front exterior view of the United States Supreme Court building showing the portico and columns."
    ),
    (
        "r035",
        "https://commons.wikimedia.org/wiki/File:Official_roberts_CJ.jpg",
        "chief_justice_roberts_portrait",
        "image",
        "Official Supreme Court photographic portrait of Chief Justice John G. Roberts Jr. in black robes."
    ),
    (
        "r036",
        "https://commons.wikimedia.org/wiki/File:Warren_Court_(1962_-_1965).jpg",
        "warren_court_1965",
        "image",
        "Group portrait of the justices of the Warren Court seated together in the 1960s."
    ),
    (
        "r037",
        "https://commons.wikimedia.org/wiki/File:The_Gerry-Mander_Edit.png",
        "gerry_mander_cartoon_1812",
        "image",
        "The 1812 Boston Gazette Gerry-mander political cartoon showing an election district shaped like a salamander monster."
    ),
    (
        "r038",
        "https://commons.wikimedia.org/wiki/File:Elbridge_Gerry_-_engraved_by_J.B._Longacre._LCCN94509765.jpg",
        "elbridge_gerry_portrait",
        "image",
        "Engraved portrait of Elbridge Gerry after the c. 1810 painting by John Vanderlyn."
    ),
    (
        "r039",
        "https://commons.wikimedia.org/wiki/File:Blank_US_Map_(states_only).svg",
        "us_states_blank_map",
        "map",
        "Blank outline map of the fifty United States showing all state borders with Alaska and Hawaii insets."
    ),
    (
        "r040",
        "https://commons.wikimedia.org/wiki/File:119th_Congressional_District_National_Wall_Map.pdf",
        "us_house_districts_map_119th",
        "map",
        "United States Census Bureau national wall map showing congressional districts of the 119th Congress."
    ),
    (
        "r041",
        "https://commons.wikimedia.org/wiki/File:Texas_Congressional_Districts,_120th_Congress_(PLANC2333).svg",
        "texas_congressional_map_2025",
        "map",
        "Map of Texas congressional districts for the 120th Congress following the 2025 redistricting plan PLANC2333."
    ),
    (
        "r042",
        "https://commons.wikimedia.org/wiki/File:California_Congressional_Districts,_120th_Congress_(upon_Approval_of_Prop_50_(2025))_(new_version).svg",
        "california_prop50_map_2025",
        "map",
        "Map of California congressional districts for the 120th Congress under Proposition 50 (2025)."
    ),
    (
        "r043",
        "https://commons.wikimedia.org/wiki/File:Ohio_Congressional_Districts,_120th_Congress.svg",
        "ohio_congressional_map_2025",
        "map",
        "Map of Ohio congressional districts for the 120th Congress adopted in late 2025."
    ),
    (
        "r044",
        "https://commons.wikimedia.org/wiki/File:North_Carolina_Congressional_Districts,_120th_Congress.svg",
        "north_carolina_map_2025",
        "map",
        "Map of North Carolina congressional districts for the 120th Congress enacted in late 2025."
    ),
    (
        "r045",
        "https://commons.wikimedia.org/wiki/File:Florida_Congressional_Districts,_120th_Congress_(Plan_EOGPCRP2026).svg",
        "florida_congressional_map_2026",
        "map",
        "Map of Florida congressional districts for the 120th Congress under Plan EOGPCRP2026 signed in May 2026."
    ),
    (
        "r046",
        "https://commons.wikimedia.org/wiki/File:Missouri_Congressional_Districts,_120th_Congress.svg",
        "missouri_map_2022_vs_2025",
        "map",
        "Map of Missouri congressional districts showing the 120th Congress redistricting configuration."
    ),
    (
        "r047",
        "https://commons.wikimedia.org/wiki/File:Virginia_Congressional_Districts,_118th_Congress.svg",
        "virginia_congressional_map_current",
        "map",
        "Map of Virginia congressional districts currently in use as drawn by the Supreme Court of Virginia."
    ),
    (
        "r048",
        "https://commons.wikimedia.org/wiki/File:Utah_Congressional_Districts,_120th_Congress.svg",
        "utah_court_map_2025",
        "map",
        "Map of Utah congressional districts showing the court-ordered configuration for the 120th Congress."
    ),
    (
        "r049",
        "https://commons.wikimedia.org/wiki/File:The_Texas_Capitol,_Austin,_Texas_LCCN2014632069.tif",
        "texas_capitol_photo",
        "image",
        "Exterior photograph of the Texas State Capitol building and dome in Austin, Texas."
    ),
    (
        "r050",
        "https://commons.wikimedia.org/wiki/File:California_State_Capitol_in_Sacramento.jpg",
        "california_state_capitol_photo",
        "image",
        "Daytime exterior photograph of the California State Capitol building and surrounding park in Sacramento."
    ),
    (
        "r051",
        "https://commons.wikimedia.org/wiki/File:2026_United_States_Senate_elections_results_map.svg",
        "senate_2026_races_map",
        "map",
        "Map of the United States showing the 33 Class II Senate seats up for election in 2026."
    ),
    (
        "r052",
        "https://commons.wikimedia.org/wiki/File:Voting_booths_inside_Combined_Polling_Place_Zion_Lutheran_Church_in_Grand_Rapids,_Minnesota_on_Election_Day_(53317086671).jpg",
        "polling_place_photo",
        "image",
        "Interior view of a row of blue privacy voting booths set up in an American polling place on election day."
    ),
    (
        "r053",
        "https://commons.wikimedia.org/wiki/File:Ballot_and_blue_envelope_from_NLRB_voter_kit,_2026.jpg",
        "mail_ballot_envelope_photo",
        "image",
        "An official mail ballot and blue return envelope laying flat on a wooden surface."
    ),
    (
        "r054",
        "https://commons.wikimedia.org/wiki/File:2008recountMN.JPG",
        "ballot_counting_photo",
        "image",
        "Election workers seated at tables inspecting and counting paper ballots during the 2008 Minnesota Senate recount."
    ),
    (
        "r055",
        "https://commons.wikimedia.org/wiki/File:2020-10-20_14_34_02_Line_for_early_voting_along_Center_Street_in_Herndon,_Fairfax_County,_Virginia.jpg",
        "early_voting_line_photo",
        "image",
        "Voters waiting in an outdoor early voting line along a sidewalk in Virginia during the 2020 election."
    ),
    (
        "r056",
        "https://commons.wikimedia.org/wiki/File:Dewey_Defeats_Truman.jpg",
        "dewey_defeats_truman_1948",
        "image",
        "President Harry S. Truman smiling while holding up the famous incorrect Dewey Defeats Truman edition of the Chicago Daily Tribune in 1948."
    ),
    # r057 was already downloaded
]

def main():
    print(f"Starting downloads for {len(DOWNLOADS)} assets...")
    for idx, (req_id, url, name, kind, shows) in enumerate(DOWNLOADS, 1):
        print(f"\n[{idx}/{len(DOWNLOADS)}] Downloading {req_id} -> {name} ({kind})...")
        cmd = [
            "python", "agents/downloader/fetch.py", "get", "midterms_2026_at_stake",
            url,
            "--name", name,
            "--request", req_id,
            "--kind", kind,
            "--shows", shows
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            print(f"ERROR downloading {req_id}: {res.stderr or res.stdout}")
        else:
            print(f"SUCCESS: {res.stdout.strip()}")
        # Pause 1.2s to be polite and avoid 429 rate limit
        time.sleep(1.2)

if __name__ == '__main__':
    main()
