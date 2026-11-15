# Antigravity prompt: archive footage (Video 11)

Project: `paige_studio/projects/trump_family_business/`. Work only in that folder. Do not touch any other project.

Task: find real, rights-cleared film clips for the shots below and save each as `assets/clips/<name>.mp4` (H.264, 1280x720 or larger, no audio needed, 5 to 15 seconds each: cut the best stretch with ffmpeg, `-ss <start> -t <len>`). Add an entry for each in `assets/index.json` in the same format as the others (`kind: "video"`, file, title, shows, source = the page URL, url = the direct file, license, license_text, credit, date_of_work, by, downloaded).

Where to look (only these): Internet Archive (archive.org: Prelinger Archives, National Archives collections, US government film), the National Archives catalog (catalog.archives.gov, "Moving Images"), Library of Congress (loc.gov film and video), Wikimedia Commons video files with a free licence, NASA and other US government sites. Accept public domain, CC0, CC-BY, CC-BY-SA only. Not YouTube, not news-agency or TV-network footage, not stock sites.

Hard rules:
1. Real URLs only. Open the item page before you download. Never invent a URL, a file, or a licence.
2. Never generate, edit or composite footage to stand in for a missing clip.
3. The clip must match the place and period in its name. A different city or decade does not count.
4. Look at the clip (extract three frames and check them) before you keep it. Reject clips with watermarks, burned-in logos, or a title card over the action.
5. If you cannot find a good one after 5 searches, write `not_found` for it in `assets/footage_report.md` and move on.

Clips wanted (name: what it must show):
- `footage_new_york_harbor_1900s`: ships, piers or Ellis Island / lower Manhattan waterfront, 1895 to 1915.
- `footage_immigrants_steerage_ellis_island`: immigrants arriving, 1900 to 1915.
- `footage_klondike_gold_rush`: Chilkoot Pass, Dawson, Whitehorse or the Yukon River, 1897 to 1905.
- `footage_seattle_1900s`: Seattle waterfront or streets, 1895 to 1915.
- `footage_bavaria_german_village_1900s`: a German wine village or town street, 1900 to 1930.
- `footage_new_york_street_1910s`: horse carts and crowds on a New York street, 1905 to 1920.
- `footage_1918_influenza`: the 1918 flu in a US city (masks, wards), US government source.
- `footage_post_war_housing_boom_1950`: new apartment blocks or garden apartments going up, US, 1946 to 1955.
- `footage_construction_site_1950s`: bricklayers, cranes, a building site, 1950 to 1960.
- `footage_us_senate_hearing_1954`: a Senate committee hearing room, 1950 to 1956 (no McCarthy hearing footage).
- `footage_coney_island_1950s`: Coney Island beach, boardwalk or rides, 1950 to 1965.
- `footage_new_york_aerial_1950s`: aerial of Brooklyn or Queens housing, 1950 to 1965.
- `footage_twa_airliner_1960`: a TWA propeller or jet airliner, boarding or flying, 1955 to 1965.
- `footage_worlds_fair_1964`: the New York World's Fair, Flushing Meadows.
- `footage_new_york_1970s_decline`: New York in the mid 1970s, the fiscal crisis, burned-out blocks, subways.
- `footage_times_square_1975`: Times Square, 1970 to 1980.
- `footage_grand_central_1970s`: Grand Central Terminal or 42nd Street, 1970 to 1980.
- `footage_fifth_avenue_1970s_80s`: Fifth Avenue pedestrians and shops, 1975 to 1985.
- `footage_demolition_wrecking_ball`: a wrecking ball or building demolition in a US city, 1960 to 1985.
- `footage_construction_tower_1980s`: a high-rise going up in New York or a US city, 1978 to 1986.

When done, write `assets/footage_report.md`: one line per name: found (source URL, licence, clip length) or not_found (what you tried). Stop after the report.
