import json
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
SRC = ["Wikimedia Commons", "Library of Congress", "National Archives (NARA)", "Architect of the Capitol",
       "Senate.gov / House.gov official", "White House / presidential library (public domain official photos)",
       "Smithsonian Open Access"]
R = []


def add(name, need, use, search, ch):
    R.append(dict(id=f"r{len(R) + 1:03d}", name=name, need=need, scene="general", chapter=ch, use=use,
                  why="Midterms video: the narration needs this picture", search=search, sources=SRC, status="open"))


add("us_capitol_dome_photo", "The US Capitol, west or east front, daytime, clean wide photo (US government or CC)", "image", ["US Capitol building photo Architect of the Capitol", "Capitol dome Wikimedia Commons featured"], "1")
add("us_capitol_night_photo", "The US Capitol dome lit at night, wide", "image", ["US Capitol night dome lit photo"], "1")
add("house_chamber_photo", "The House of Representatives chamber in session, wide, official House or US government photo", "image", ["House of Representatives chamber official photo", "House chamber 118th Congress"], "2")
add("senate_chamber_photo", "The Senate chamber, wide, official Senate or US government photo", "image", ["Senate chamber photo senate.gov", "US Senate chamber Wikimedia"], "2")
add("us_constitution_p1_nara", "The Constitution of the United States, first page (Article I begins), NARA scan", "document", ["US Constitution page 1 National Archives scan"], "2")
add("seventeenth_amendment_text", "The Seventeenth Amendment (direct election of senators): joint resolution or ratification document, NARA scan", "document", ["17th Amendment National Archives scan", "Seventeenth Amendment joint resolution 1912"], "2")
add("constitution_article_i_section_4", "Article I Section 4 text (Elections Clause) as a clear page or crop of the Constitution", "document", ["Constitution Article I Section 4 Elections Clause text scan"], "6")
add("vp_jd_vance_portrait", "Official portrait of Vice President J. D. Vance (US government work)", "image", ["JD Vance official vice presidential portrait"], "2")

for name, who, s in [
    ("fdr_portrait_1930s", "Franklin D. Roosevelt, official or Library of Congress portrait, 1930s", "Franklin Roosevelt portrait 1933 Library of Congress"),
    ("truman_portrait_1945", "Harry S. Truman, official portrait or LoC photo, 1940s", "Harry Truman official portrait"),
    ("eisenhower_portrait_1950s", "Dwight D. Eisenhower official portrait 1950s", "Eisenhower official portrait 1959"),
    ("jfk_portrait_1961", "John F. Kennedy official White House portrait photo 1961", "John F Kennedy official portrait 1963"),
    ("lbj_portrait_1964", "Lyndon B. Johnson official portrait photo 1960s", "Lyndon Johnson official portrait 1964"),
    ("nixon_portrait_1970s", "Richard Nixon official portrait 1970s", "Richard Nixon official portrait 1971"),
    ("ford_portrait_1974", "Gerald Ford official portrait 1974", "Gerald Ford official portrait 1974"),
    ("reagan_portrait_1981", "Ronald Reagan official White House portrait 1981", "Ronald Reagan official portrait 1981"),
    ("clinton_portrait_1993", "Bill Clinton official portrait 1993", "Bill Clinton official portrait 1993"),
    ("bush43_portrait_2003", "George W. Bush official White House portrait photo 2003", "George W Bush official portrait 2003"),
    ("obama_portrait_2009", "Barack Obama official portrait 2009 (Pete Souza, public domain)", "Barack Obama official portrait 2009 Pete Souza"),
    ("trump_portrait_2017", "Donald Trump official portrait 2017 (US government)", "Donald Trump official portrait 2017"),
    ("biden_portrait_2021", "Joe Biden official portrait 2021 (US government)", "Joe Biden official portrait 2021"),
    ("trump_portrait_2025", "Donald Trump official White House portrait 2025 (US government)", "Donald Trump official portrait 2025 white house"),
]:
    add(name, who, "image", [s], "1")

add("depression_breadline_1930s", "Great Depression: men in a breadline or a Dorothea Lange photograph (Library of Congress)", "image", ["Great Depression breadline Library of Congress photo", "Dorothea Lange Library of Congress"], "3")
add("new_deal_wpa_poster", "A WPA / New Deal poster (public domain, LoC)", "image", ["WPA poster Library of Congress New Deal"], "3")
add("clinton_impeachment_1998", "The House impeachment debate or vote, December 1998, or Clinton at the White House that month (US government source)", "image", ["Clinton impeachment 1998 House floor photo public domain"], "3")
add("bush_ground_zero_2001", "George W. Bush at Ground Zero, September 14 2001 (Eric Draper official White House photo)", "image", ["George W Bush Ground Zero megaphone 2001 official photo"], "3")
add("pentagon_september_11", "The Pentagon after the attack, September 2001, US government photo", "image", ["Pentagon September 11 2001 US government photo"], "3")
add("nixon_resignation_helicopter", "Nixon waving from the helicopter, August 9 1974 (NARA / White House)", "image", ["Nixon farewell helicopter 1974 National Archives"], "5")
add("gingrich_house_1995", "Newt Gingrich as Speaker, official House portrait 1995", "image", ["Newt Gingrich official Speaker portrait 1995"], "5")
add("pelosi_gavel_2019", "Nancy Pelosi receiving the Speaker's gavel, January 2019, US government photo", "image", ["Nancy Pelosi Speaker gavel January 2019 official photo", "Nancy Pelosi official portrait"], "11")
add("obama_state_of_union_2010", "Obama addressing Congress, 2010 State of the Union (Pete Souza, public domain)", "image", ["Obama State of the Union 2010 official photo"], "5")
add("trump_state_of_union_2019", "Trump and Pelosi at the 2019 State of the Union, official photo (US government)", "image", ["2019 State of the Union Pelosi Pence official photo"], "11")
add("iraq_war_us_troops_2005", "US troops in Iraq 2003-2006, US Department of Defense photo (public domain)", "image", ["US Army soldiers Iraq 2005 defense.gov photo"], "5")
add("supreme_court_building_photo", "The US Supreme Court building, front, clean daytime photo (public domain)", "image", ["US Supreme Court building photo Architect of the Capitol"], "6")
add("chief_justice_roberts_portrait", "Official portrait of Chief Justice John Roberts (Supreme Court / US government)", "image", ["John Roberts official portrait Chief Justice supremecourt.gov"], "6")
add("warren_court_1965", "The Warren Court group portrait, 1960s (public domain), for Wesberry v. Sanders", "image", ["Warren Court 1965 official group portrait"], "6")
add("gerry_mander_cartoon_1812", "The 1812 Gerry-mander cartoon (Boston Gazette): the district drawn as a salamander", "image", ["Gerry-mander 1812 cartoon Boston Gazette Elkanah Tisdale"], "6")
add("elbridge_gerry_portrait", "Portrait of Elbridge Gerry (John Vanderlyn, c. 1810, public domain)", "image", ["Elbridge Gerry portrait Vanderlyn"], "6")

add("us_states_blank_map", "Clean blank map of the 50 US states (Alaska and Hawaii insets), public domain / CC", "map", ["blank US states map svg Wikimedia", "United States blank map 50 states"], "general")
add("us_house_districts_map_119th", "Map of US congressional districts, 119th Congress (Wikimedia Commons or US Census)", "map", ["119th United States Congress House districts map", "US congressional districts map 2025"], "8")
add("texas_congressional_map_2025", "Texas congressional districts map, 2025 new map (Commons, CC BY-SA ok with credit)", "map", ["Texas 2025 congressional districts map Commons"], "7")
add("california_prop50_map_2025", "California congressional districts map under Proposition 50 (2025)", "map", ["California Proposition 50 congressional map 2025"], "7")
add("ohio_congressional_map_2025", "Ohio congressional districts map adopted October 2025", "map", ["Ohio 2025 congressional district map commission"], "7")
add("north_carolina_map_2025", "North Carolina congressional districts map adopted October 2025", "map", ["North Carolina 2025 congressional map NC-1"], "7")
add("florida_congressional_map_2026", "Florida congressional districts map signed May 2026", "map", ["Florida 2026 congressional map redistricting"], "7")
add("missouri_map_2022_vs_2025", "Missouri congressional districts: the 2022 map and the 2025 proposed map", "map", ["Missouri 2025 congressional map proposed"], "7")
add("virginia_congressional_map_current", "Virginia congressional districts map currently in use (2021 court-drawn)", "map", ["Virginia congressional districts map 2021 court-drawn"], "7")
add("utah_court_map_2025", "Utah court-imposed congressional map (Map 1, November 2025)", "map", ["Utah court-ordered congressional map 2025"], "7")
add("texas_capitol_photo", "Texas State Capitol in Austin, clean exterior photo (CC / PD)", "image", ["Texas State Capitol Austin photo Wikimedia featured"], "7")
add("california_state_capitol_photo", "California State Capitol in Sacramento, exterior photo (CC / PD)", "image", ["California State Capitol Sacramento photo Wikimedia"], "7")
add("senate_2026_races_map", "Map of the 2026 US Senate elections (Commons): which states are up", "map", ["2026 United States Senate elections map Commons"], "9")

add("polling_place_photo", "A US polling place with voting booths (CC / PD photo, no identifiable faces)", "image", ["polling place voting booths Wikimedia Commons CC0", "voting booth Library of Congress photo"], "12")
add("mail_ballot_envelope_photo", "A mail-in ballot and return envelope (CC0 / PD photo)", "image", ["mail in ballot envelope photo Commons"], "12")
add("ballot_counting_photo", "Election workers counting ballots (US government or CC photo)", "image", ["election workers counting ballots photo public domain"], "12")
add("early_voting_line_photo", "People in line for early voting (CC / PD photo)", "image", ["early voting line photo Wikimedia Commons"], "12")
add("dewey_defeats_truman_1948", "Truman holding the Chicago Tribune front page, 1948 (use only if licence is clearly public domain; else leave open)", "image", ["Dewey Defeats Truman photo licence public domain"], "12")
add("i_voted_sticker_photo", "An 'I Voted' sticker (CC0 / PD)", "image", ["I voted sticker Wikimedia Commons CC0"], "13")

(HERE / "assets" / "requests.json").write_text(json.dumps({"requests": R}, indent=2), encoding="utf8")
print(len(R))
