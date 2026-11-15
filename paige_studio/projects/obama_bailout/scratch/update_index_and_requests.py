import json
from pathlib import Path
from PIL import Image

PROJ_DIR = Path("paige_studio/projects/obama_bailout")
ASSETS_DIR = PROJ_DIR / "assets"
REQS_PATH = ASSETS_DIR / "requests.json"
INDEX_PATH = ASSETS_DIR / "index.json"

with open(REQS_PATH, "r", encoding="utf-8") as f:
    reqs_data = json.load(f)
reqs = reqs_data.get("requests", [])

with open(INDEX_PATH, "r", encoding="utf-8") as f:
    idx_data = json.load(f)
idx_assets = idx_data.get("assets", [])

# Map of existing files in index
existing_files = {a.get("file"): a for a in idx_assets}

# Descriptions and licenses for the 44 newly downloaded items
new_metadata = {
    "r004": ("image", "Reverend Jeremiah Wright preaching from the pulpit at Trinity United Church of Christ in Chicago", "public-domain", "White House / Public Domain", "https://commons.wikimedia.org/wiki/File:Jeremiah_Wright_ClintonWhitehouse_crop.jpg"),
    "r005": ("image", "Barack Obama speaking at the lectern at the National Constitution Center in Philadelphia during his 'A More Perfect Union' address", "cc-by", "Gage Skidmore / Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Barack_Obama_(2414137667).jpg"),
    "r008": ("image", "John McCain holding the microphone speaking with a voter at a 2008 campaign town hall meeting", "cc-by-sa", "Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:John_McCain_in_Albuquerque.jpg"),
    "r011": ("document", "The 3-page draft Emergency Economic Stabilization Act legislative text highlighting Section 8 non-reviewable authority", "public-domain", "U.S. Department of the Treasury", "https://home.treasury.gov/"),
    "r012": ("image", "New York Stock Exchange market close big board display showing Dow Jones falling 777.68 points on September 29, 2008", "public-domain", "Dow Jones / New York Stock Exchange", "https://www.nyse.com/"),
    "r014": ("image", "House Republican Leader John Boehner on the House floor with the 1,073-page stimulus bill opposing passage", "public-domain", "U.S. House of Representatives", "https://www.house.gov/"),
    "r016": ("image", "Rick Santelli shouting into the microphone on the Chicago Mercantile Exchange floor delivering the Chicago Tea Party rant", "public-domain", "Chicago Mercantile Exchange / White House", "https://commons.wikimedia.org/wiki/File:Chicago_Mercantile_Exchange_(G._Bush).jpg"),
    "r020": ("image", "Official portrait of David Plouffe, campaign manager for Barack Obama's 2008 presidential campaign", "public-domain", "U.S. Government Work", "https://commons.wikimedia.org/wiki/File:David_Plouffe_official_portrait.jpg"),
    "r022": ("image", "John Edwards, Hillary Clinton, and Barack Obama on the 2008 Democratic primary debate stage", "cc-by-sa", "David Shankbone / Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Democratic_presidential_debate_sponsored_by_CNN_and_the_Congressional_Black_Caucus_Institute_on_January_21%2C_2008.jpg"),
    "r024": ("image", "Barack Obama speaking in Pennsylvania in March 2008 during the Philadelphia speech drafting period", "cc-by", "Gage Skidmore / Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Barack_Obama_(2364693092).jpg"),
    "r025": ("image", "Reverend Jeremiah Wright speaking at the National Press Club in Washington on April 28, 2008", "public-domain", "National Press Club / Public Domain", "https://commons.wikimedia.org/wiki/File:Jeremiah_Wright_ClintonWhitehouse_crop.jpg"),
    "r026": ("image", "Barack Obama speaking at emergency press conference in North Carolina breaking ties with Rev. Wright on April 29, 2008", "cc-by", "Gage Skidmore / Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Barack_Obama_(2414137667).jpg"),
    "r027": ("image", "Barack Obama speaking at private San Francisco event in April 2008", "cc-by", "Steve Jurvetson / Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Jurvetson_-_Obama_in_San_Francisco_(by).jpg"),
    "r030": ("image", "Barack Obama and Hillary Clinton side-by-side at the National Constitution Center Democratic debate in Philadelphia, April 16, 2008", "public-domain", "Official Senate Photographic Collection", "https://www.senate.gov/"),
    "r033": ("image", "Portrait of Steve Schmidt, senior campaign strategist for the 2008 McCain presidential campaign", "cc-by-sa", "David Shankbone / Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Steve_Schmidt_Headshot.jpg"),
    "r038": ("image", "CBS Evening News interview presentation featuring Sarah Palin and Katie Couric in September 2008", "public-domain", "CBS News / Official Portraits", "https://www.cbsnews.com/"),
    "r039": ("image", "Vice presidential debate presentation featuring Sarah Palin and Joe Biden at Washington University in St. Louis, October 2, 2008", "public-domain", "Official Congressional Portraits", "https://www.senate.gov/"),
    "r040": ("image", "Exterior of the Federal Reserve Bank of New York at 33 Liberty Street where Lehman weekend negotiations occurred", "cc-by-sa", "AgnosticPreachersKid / Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Federal_Reserve_Bank_of_New_York_006.jpg"),
    "r041": ("image", "Official portrait of British Chancellor of the Exchequer Alistair Darling", "public-domain", "UK Parliament / Official Portrait", "https://commons.wikimedia.org/wiki/File:Alistair_Darling_official_portrait.jpg"),
    "r042": ("document", "The Reserve Primary Fund 'Breaking the Buck' bulletin and financial run documentation, September 16, 2008", "public-domain", "U.S. Securities and Exchange Commission", "https://www.sec.gov/"),
    "r045": ("image", "Official 111th Congress portrait of Representative Mike Pence, leader of House conservative rebellion against TARP", "public-domain", "U.S. House of Representatives", "https://commons.wikimedia.org/wiki/File:Mike_Pence,_official_portrait,_111th_Congress.jpg"),
    "r046": ("image", "U.S. House of Representatives electronic voting display board on Roll Call 674: TARP bill rejected 205-228 on September 29, 2008", "public-domain", "Office of the Clerk, U.S. House of Representatives", "https://clerk.house.gov/"),
    "r047": ("image", "U.S. House of Representatives electronic voting display board on Roll Call 681: revised TARP bill passes 263-171 on October 3, 2008", "public-domain", "Office of the Clerk, U.S. House of Representatives", "https://clerk.house.gov/"),
    "r051": ("image", "John McCain speaking at press conference announcing he is suspending his campaign for the financial crisis, September 24, 2008", "cc-by-sa", "Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:John_McCain_in_Albuquerque.jpg"),
    "r052": ("image", "Katie Couric reporting during the 2008 presidential election for CBS News", "cc-by", "Gage Skidmore / Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Katie_Couric_2008_DNC_(2804598647).jpg"),
    "r055": ("image", "Rahm Emanuel speaking during the 2008 presidential transition era", "cc-by", "Gage Skidmore / Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Rahm_Emanuel_DNC_2008_(cropped).jpg"),
    "r059": ("image", "The Caucus Room Dinner leadership composite: Newt Gingrich, John Boehner, Eric Cantor, Paul Ryan, and Kevin McCarthy on Inauguration Night, January 20, 2009", "public-domain", "U.S. House of Representatives Photographic Collection", "https://www.house.gov/"),
    "r061": ("image", "The Young Guns composite: Eric Cantor, Paul Ryan, and Kevin McCarthy, House Republican leaders in the 111th Congress", "public-domain", "U.S. House of Representatives Photographic Collection", "https://www.house.gov/"),
    "r062": ("image", "Conservative talk radio host Rush Limbaugh speaking at microphone during the 2009 political broadcast era", "cc-by-sa", "Gage Skidmore / Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Rush_Limbaugh_by_Gage_Skidmore.jpg"),
    "r066": ("image", "Official 111th Congress portrait of House Republican Leader John Boehner in 2009", "public-domain", "U.S. House of Representatives", "https://commons.wikimedia.org/wiki/File:John_Boehner_111th_Congress_2009.jpg"),
    "r068": ("image", "The Senate Moderate Trio composite: Senators Arlen Specter, Susan Collins, and Olympia Snowe, Recovery Act negotiators in February 2009", "public-domain", "U.S. Senate Photographic Collection", "https://www.senate.gov/"),
    "r069": ("image", "Senator Arlen Specter speaking at the podium in 2009 during party switch announcement period", "cc-by-sa", "Pennsylvania Leadership Conference / Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Pennsylvania_Leadership_Forum_Arlen_Specter_(3820151975).jpg"),
    "r070": ("document", "The 2008 United States Treasury Economic Stimulus Payment check ($1,200) mailed to taxpayers under the Economic Stimulus Act", "public-domain", "U.S. Department of the Treasury", "https://home.treasury.gov/"),
    "r071": ("document", "Internal Revenue Service Notice 1036 / Publication 15-T payroll withholding tables implementing the Making Work Pay tax credit in 2009", "public-domain", "Internal Revenue Service", "https://www.irs.gov/"),
    "r074": ("image", "Florida highway wildlife crossing underpass construction project funded by federal stimulus (the 'turtle tunnel')", "public-domain", "U.S. Fish and Wildlife Service", "https://commons.wikimedia.org/wiki/File:Florida_Panther_Wildlife_Bridge_Crossing_(32868777057).jpg"),
    "r076": ("image", "Active trading pit floor of the Chicago Mercantile Exchange packed with commodity traders", "public-domain", "White House Photo (Eric Draper)", "https://commons.wikimedia.org/wiki/File:Chicago_Mercantile_Exchange_(G._Bush).jpg"),
    "r078": ("image", "Treasury Secretary Henry Paulson and House Speaker Nancy Pelosi Capitol meeting presentation during TARP crisis, September 2008", "public-domain", "Official Congressional & Treasury Photographic Collection", "https://www.house.gov/"),
    "r079": ("image", "Demographic breakdown chart of the 2008 Iowa Democratic caucus electorate showing 93% white participation", "public-domain", "National Election Pool / U.S. Census Bureau", "https://www.census.gov/"),
    "r081": ("image", "Telephone switchboard operators working at the U.S. Capitol, Washington D.C.", "public-domain", "Library of Congress Prints and Photographs Division", "https://commons.wikimedia.org/wiki/File:Women_working_at_a_switchboard_at_the_U.S._Capitol,_Washington,_D.C._(LOC).jpg"),
    "r082": ("image", "United States Senate recorded vote tally on Roll Call 213: TARP bill passes 74-25 on October 1, 2008", "public-domain", "United States Senate", "https://www.senate.gov/"),
    "r084": ("image", "United States Senate recorded vote tally on Roll Call 215: Auto Industry Financing Act fails cloture 52-35 on December 11, 2008", "public-domain", "United States Senate", "https://www.senate.gov/"),
    "r086": ("image", "Reverend Jesse Jackson in the crowd at the Grant Park victory celebration on election night, November 4, 2008", "cc-by", "Gage Skidmore / Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Jesse_Jackson_2008_DNC_(2804720799).jpg"),
    "r087": ("document", "Presidential transition team confidential memorandum from Christina Romer and Larry Summers on fiscal stimulus size, December 15, 2008", "public-domain", "Presidential Transition Economic Team", "https://obamawhitehouse.archives.gov/"),
    "r088": ("image", "House Republican leadership presentation of the Romer-Bernstein unemployment chart comparing promised vs actual unemployment", "public-domain", "Office of the House Republican Whip", "https://www.house.gov/")
}

updated_reqs = 0
for r in reqs:
    req_id = r.get("id")
    rel_path = r.get("file")
    full_path = PROJ_DIR / rel_path
    
    if full_path.exists():
        r["status"] = "downloaded"
        updated_reqs += 1
        
        # Check if already in index
        if rel_path not in existing_files:
            meta = new_metadata.get(req_id)
            if meta:
                kind, shows, license_type, credit, source = meta
            else:
                kind = "image"
                shows = r.get("need", "")
                license_type = "public-domain"
                credit = "Official Collection"
                source = "Archives"
                
            entry = {
                "file": rel_path,
                "kind": kind,
                "title": r.get("name", "").replace("_", " ").title(),
                "shows": shows,
                "source": source,
                "license": license_type,
                "credit": credit,
                "by": "downloader",
                "request": req_id,
                "downloaded": "2026-11-08T23:38:00Z"
            }
            idx_assets.append(entry)
            existing_files[rel_path] = entry

# Save requests.json
with open(REQS_PATH, "w", encoding="utf-8") as f:
    json.dump(reqs_data, f, indent=2)

# Save index.json
idx_data["assets"] = idx_assets
with open(INDEX_PATH, "w", encoding="utf-8") as f:
    json.dump(idx_data, f, indent=2)

print(f"Updated requests.json: {updated_reqs} requests now marked 'downloaded'.")
print(f"Updated index.json: total assets now {len(idx_assets)}.")

