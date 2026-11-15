# Antigravity prompt: picture round 3, replace stand-in photos (Video 11)

Project: `paige_studio/projects/trump_family_business/`. Work only in that folder. Do not touch any other project.

Why: the sync audit found shots whose picture shares nothing with the sentence on screen (`review/standin_requests.md` has all of them). Most of those sentences are abstract (a figure, a quote, a court finding) and are being turned into typed words. The ones below name something a camera can see, so they need a real picture.

Task: for each request, find ONE real picture and save it as `assets/images/<name>.jpg` (at least 1600 px wide), then add an entry to `assets/index.json` in the same format as the others (title, shows, source page URL, direct url, license, license_text, credit, date_of_work, by, downloaded). Do not overwrite an existing file; use the exact `<name>` given.

Where to look (only these): Library of Congress, National Archives catalog, NYPL Digital Collections, Wikimedia Commons (free licences only), Internet Archive, New York City Municipal Archives, FHA/HUD and other US government sites. Accept public domain, CC0, CC-BY, CC-BY-SA. Not news agencies, not stock sites, not Getty/AP.

Hard rules:
1. Real URLs only. Open the item page before you download. Never invent a URL, file or licence.
2. Never generate, edit or composite a picture.
3. The picture must show what the name says, in that place and period. Read the caption and the date on the item page before you keep it. A different city, decade or person does not count.
4. If you cannot find a good one after 5 searches, write `not_found` for it in `assets/round3_report.md` and move on. Do not substitute something close.

Requests:

| name | the sentence it sits under | must show |
|---|---|---|
| `trump_apartment_complex_brooklyn` | "...sued that builder, his son Donald, and their company, which managed at least 14,000 apartments." | an apartment complex built by Fred Trump in Brooklyn or Queens (Beach Haven, Shore Haven, Trump Village), exterior, 1950s to 1970s |
| `trump_tower_exterior_1983` | "The site would become Trump Tower." | Trump Tower, 725 Fifth Avenue, exterior street view, 1983 to 1986 |
| `senate_banking_committee_hearing_1954` | "Senator Homer Capehart, of Indiana, held hearings in the spring and summer of 1954." | the Senate Banking and Currency Committee in session, 1954 (or Capehart at a hearing), not the McCarthy hearings |
| `radio_news_1970s` | "On the morning of the 15th of October 1973, Donald Trump was listening to the news on his radio..." | a clock radio or kitchen/car radio, early 1970s, no brand logos filling the frame |
| `polish_workers_demolition_1980` | "The Polish workers were told they'd be let go, but some stayed until June." | construction or demolition workers at a New York site, 1979 to 1981 (Bonwit Teller demolition if it exists) |
| `tiffany_fifth_avenue_1980` | "...could rise beside him and block the view." | the Tiffany & Co. building on Fifth Avenue at 57th Street, 1975 to 1985 |
| `bonwit_teller_demolition_1980` | demolition of the Bonwit Teller building | the building being taken down, Fifth Avenue, 1980 |
| `trump_tower_atrium_1983` | "...a pianist in a tuxedo played in the lobby." | the Trump Tower atrium (pink marble, waterfall), 1983 to 1986 |
| `ed_koch_mayor_portrait` | "Mayor Ed Koch tried to stop Trump from getting it for Trump Tower." | Ed Koch as mayor, 1978 to 1989, official or press portrait that is free to use |
| `hugh_carey_portrait_governor` | state approval of the Commodore deal | Governor Hugh Carey, 1975 to 1982 |
| `senate_report_1954_page123` | "...his Brooklyn project in it, once, on page 123, next to a table." | a scan of page 123 of the 1954 Senate Banking Committee report on FHA investigation (HathiTrust, Internet Archive or GovInfo full-text scan). Save the page as an image. |

Report in `assets/round3_report.md`: one line per name: found (source URL, licence, size) or not_found (what you tried). Stop after the report.
