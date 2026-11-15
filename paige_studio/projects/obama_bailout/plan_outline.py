"""Writes plan.md (sign-off 1) for the Obama Bailout video from the outline below and the aligned voice.

    python projects/obama_bailout/plan_outline.py

Each row: first sentence number | scene type | what we see | pictures (file names from assets/requests.json).
Sentence numbers and times come from scratch/sentences.txt (python agents/builder/sentences.py obama_bailout);
re-run both after the voice changes and the times follow. Scene types:
  K kinetic-hook   CH full-chapter-card   B full-broll-image   D full-document   G full-globe-map
  H host-painting  HC host-close-talk     ST host-stats-row    MC host-money-counter  CL host-checklist  TL host-life-timeline
  PP stage-paper-print   S2 stage-two-characters   CMP stage-compare
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
KINDS = {
    'K': 'kinetic / kinetic-hook', 'CH': 'full / full-chapter-card', 'B': 'full / full-broll-image', 'D': 'full / full-document',
    'G': 'full / full-globe-map', 'H': 'host / host-painting', 'HC': 'host / host-close-talk', 'ST': 'host / host-stats-row',
    'MC': 'host / host-money-counter', 'CL': 'host / host-checklist', 'TL': 'host / host-life-timeline',
    'PP': 'stage / stage-paper-print', 'S2': 'stage / stage-two-characters', 'CMP': 'stage / stage-compare',
}

CHAPTERS = {
    1: ('Cold Open', 0),
    2: ('Chapter 1 -- The Iowa Miracle & the First Tripwire', 5),
    3: ('Chapter 2 -- The Maverick & the Populist Bomb', 41),
    4: ('Chapter 3 -- The $700 Billion Panic', 68),
    5: ('Chapter 4 -- The Bush Crash & Election Night', 91),
    6: ('Chapter 5 -- The Caucus Room Dinner', 118),
    7: ('Chapter 6 -- The $787 Billion Battle', 134),
    8: ('Chapter 7 -- The Stimulus Signed & the Spark', 154),
}

ROWS = """
0 | HC | Host: November 10, 2016 -- Trump arrives at the West Wing for the transition meeting |
0@walked | B | Trump walks into the Oval Office | obama_trump_oval_office_nov2016
0@gold | ST | Host beside "ten minutes, scheduled" | obama_trump_oval_office_nov2016
0@wore | K | "Trump wore a dark suit. A red tie." |
1 | K | "The meeting was scheduled for ten minutes." |
2 | K | "It ran for ninety." |
3 | HC | Host: aides on the Rose Garden colonnade watched through the glass, exhausted |
3@Eight | G | Globe turns to Chicago; pin on Grant Park, eight years earlier |
3@mild | ST | Host beside "240,000 people" and "behind bulletproof glass" | grant_park_celebration_nov2008
3@wept | K | "People wept in the crowd." |
4 | B | Strangers hug on Michigan Avenue, election night 2008 | grant_park_celebration_nov2008
4@stepped | K | "The young senator stepped onto the stage." |
4@Change | K | "Change has come to America." (Obama, Grant Park, 2008) |
4@divisions | K | "He told them the old divisions were finished." |
4@Yet | HC | Host: a reality TV billionaire's rally, 2016 -- the birther claim |
4@billionaire | K | "A reality TV billionaire who built his career on the claim Obama was not born in America." |
4@How | K | "How did a presidency that began with 240,000 people cheering for national unity..." |
4@end | K | "...end with Donald Trump sitting in that armchair?" |
5 | CH | Chapter card "Chapter 1: The Iowa Miracle & the First Tripwire" over a snowy caucus night | iowa_caucus_school_gym_2008
5@freezing | HC | Host: a packed school gym, caucus night, January 3, 2008 |
6 | ST | Host beside "Iowa is 94% white" | iowa_state_demographics_2008
7 | K | "White." |
8 | ST | Host beside "a first-term Black senator named Barack Hussein Obama" | obama_2008_campaign_portrait
9 | CL | Host beside a list that builds: 99 counties organized, $35 million spent, doors knocked by volunteers | plouffe_obama_field_office_2008
10 | ST | Host beside "239,000 caucusgoers" and "38% for Obama" | iowa_caucus_results_board_2008
10@Former | ST | Host beside "roughly 30% each" -- Edwards and Clinton finish level |
10@That | K | "That single night in Des Moines broke the old political assumptions." |
13 | K | "The Iowa result broke that belief in a single evening." |
14 | ST | Host beside "South Carolina: a 29-point win" over Clinton | obama_south_carolina_rally_2008
14@Money | B | Money pours into Obama's Chicago headquarters | plouffe_obama_field_office_2008
15 | MC | Host beside a counter: "$32 million raised in January 2008 alone" |
16 | HC | Host: that broke the grip big donors held over primary politics |
18 | HC | Host: "red America and blue America," Obama told the crowds, "were an illusion." |
19 | K | "Works." |
20 | HC | Host: ABC News airs the Wright sermon tapes -- "God damn America..." |
20@title | K | "The title of Obama's book came from one of Wright's own sermons." |
20@manufactured | K | "Wright: the government manufactured HIV to infect Black citizens." |
20@God | K | "'God damn America...' -- the line cable news played on loop." |
20@Inside | HC | Host: inside Chicago headquarters, aides watched their numbers drop |
20@Pennsylvania | ST | Host beside "down 8 points in days" -- Pennsylvania tracking polls | plouffe_obama_field_office_2008
21 | HC | Host: for four years, Obama had promised to heal the nation's racial wounds |
22 | K | "Now millions of voters were watching his pastor damn the nation on their televisions." |
23 | HC | Host: advisers urged a dry statement -- fire the pastor, avoid the cameras |
24 | K | "Obama refused." |
26 | HC | Host: that night, Obama sat alone at the Sheraton Society Hill, drafting his own race speech |
26@stage | B | Obama at the lectern, National Constitution Center, March 18, 2008 | national_constitution_center_obama_speech
26@spoke | ST | Host beside "thirty-seven minutes," flanked by American flags | national_constitution_center_obama_speech
28 | HC | Host: he named the grievances on both sides -- slavery and Jim Crow, factory jobs shipped overseas |
28@pointed | K | "When white factory workers lost their jobs, nobody bailed them out either." |
28@speech | HC | Host: the speech steadied the campaign; editorial boards praised it |
29 | HC | Host: Wright returns at the National Press Club, April 28, 2008 |
29@mocked | K | "Wright mocked the media, accused the campaign of posturing." |
30 | HC | Host: the next morning in North Carolina, Obama held an emergency press conference, cutting ties with Wright |
31 | K | "Days later, another comment surfaced." |
32 | HC | Host: a blogger's recording of the private fundraiser leaks online |
32@He | K | "Obama: small-town jobs had been gone for twenty-five years." |
32@added | K | "'...they cling to guns or religion... anti-immigrant or anti-trade sentiment.'" |
33 | S2 | Hillary Clinton and John McCain both pounce on the "bitter" remark | hillary_clinton_2008_campaign, mccain_2008_campaign_trail
33@Stephanopoulos | ST | Host beside "forty-five minutes on Bill Ayers and a flag pin" |
33@Ayers | K | "Bill Ayers. A missing flag lapel pin." |
33@remarks | K | "Gibson pressed him on his 'guns or religion' remarks." |
33@drew | ST | Host beside "the debate drew fierce criticism over the housing meltdown" |
34 | K | "Obama lost the Pennsylvania primary by ten points." |
35 | HC | Host: on June 3, Obama locked down the final delegates |
36 | B | Invesco Field at Mile High, Denver: Obama accepts the nomination, August 28, 2008 | obama_denver_invesco_field_2008
37 | ST | Host beside "84,000 in the stadium" | obama_denver_invesco_field_2008
38 | HC | Host: the campaign had survived its first cultural tripwires |
39 | K | "But the political debate was about to get swallowed by a financial panic." |
40 | HC | Host: take a second to hit subscribe |
41 | CH | Chapter card "Chapter 2: The Maverick & the Populist Bomb" over McCain's Senate portrait | john_mccain_portrait_2008
42 | ST | Host beside "72 years old" and "five and a half years a prisoner of war" | mccain_vietnam_pow_photo
43 | K | "He had broken with his own party on campaign finance, immigration, tax cuts." |
45 | HC | Host: Bush's approval was sinking, dragging the whole ticket with it |
45@chief | S2 | McCain's strategists weigh Lieberman and Ridge against a convention-floor walkout | mccain_strategists_schmidt_davis_2008
45@needed | K | "They needed a bold move to break the media cycle." |
45@Senior | K | "Senior party leaders warned: picking either man triggers a floor walkout." |
45@With | B | Sarah Palin, Governor of Alaska, August 2008 | sarah_palin_governor_portrait_2008
46 | ST | Host beside "under five days" of vetting |
47 | ST | Host beside "80% approval rating" in Alaska |
47@Dayton | B | McCain introduces Palin, Dayton, Ohio, August 29, 2008 | mccain_palin_dayton_announcement_2008
48 | MC | Host beside a counter: "$7 million raised online in 24 hours" |
48@Palin | HC | Host: Palin didn't speak like a Washington politician |
49 | B | Palin's acceptance speech, RNC, St. Paul, September 3, 2008 | sarah_palin_rnc_speech_2008
49@moose | HC | Host: she talked hunting moose, packing lunches, being a hockey mom |
49@Speechwriter | K | "Speechwriter Matthew Scully had drafted the address." |
49@Over | ST | Host beside "37 million watched," nearly matching Denver's 38 million | sarah_palin_rnc_speech_2008
50 | K | "'I guess a small-town mayor is sort of like a community organizer...'" |
51 | S2 | Delegates on their feet, chanting "Drill, baby, drill" | rnc_delegates_2008_convention
51@At | ST | Host beside Palin's crowds, already bigger than McCain's |
52 | K | "'Palling around with terrorists who would target their own country.'" |
52@Reporters | HC | Host: reporters traveling with Palin began hearing shouts from the crowd |
52@yelled | S2 | A Palin rally crowd shouts "Traitor!" | palin_rally_crowd_2008
53 | K | "'...and off with his head!'" |
54 | HC | Host: inside headquarters, Steve Schmidt grew alarmed |
55 | K | "The campaign had unleashed a populist fury it could not direct." |
56 | HC | Host: Palin's interview with Katie Couric airs on CBS |
57 | ST | Host beside "70 million watched" the Palin-Biden debate | palin_biden_debate_2008
57@bypassed | K | "'Say it ain't so, Joe.'" |
58 | K | "John McCain was a creature of the Senate." |
59 | HC | Host: McCain believed in old-school arguments over policy, not Senate decorum |
59@collision | S2 | McCain at a Lakeville, Minnesota town hall, October 10, 2008 | mccain_lakeville_town_hall_mic
59@terrified | K | "A man stood up, terrified of raising his kids under an Obama presidency." |
59@decent | K | "'...a person you do not have to be scared of.' (McCain, defending Obama)" |
59@booed | K | "The crowd booed. His own supporters booed him for defending his rival." |
59@Moments | S2 | Gayle Quinnell takes the microphone | mccain_lakeville_town_hall_mic
60 | S2 | Gayle Quinnell tells McCain: "He's an Arab" | mccain_lakeville_town_hall_mic
60@shook | K | "McCain: 'No, ma'am. He's a decent family man.'" |
62 | ST | Host beside "the national press praised McCain's decency" |
63 | K | "But many conservative activists were furious." |
65 | HC | Host: Lakeville proved the Republican base had moved past John McCain |
67 | K | "Wall Street was already in free fall." |
68 | CH | Chapter card "Chapter 3: The $700 Billion Panic" over the Lehman Brothers sign | lehman_brothers_sign_sept2008
69 | ST | Host beside "$639 billion in assets" and "$613 billion in debt" | lehman_brothers_sign_sept2008
69@Over | B | Paulson summons Wall Street's CEOs, Federal Reserve Bank of New York | henry_paulson_wall_street_ceos_fed_ny_2008
70 | PP | Henry Paulson's portrait: thirty-two years at Goldman Sachs | henry_paulson_portrait_2008
71 | S2 | Paulson refuses a bailout; Barclays and Darling argue it out by phone | paulson_barclays_darling_phone_2008
71@Darling | K | "British regulators would not let Barclays take on Lehman's bad assets without a full United States government indemnity." |
72 | HC | Host: Barclays walks away, and Lehman is left to fail |
72@collapse | K | "The collapse froze the global financial plumbing." |
72@Banks | K | "Banks stopped lending to each other, overnight." |
72@morning | ST | Host beside "$785 million" written off -- the fund "broke the buck" | reserve_primary_fund_broke_buck_2008
73 | HC | Host: money market funds held payroll cash and ordinary savings |
74 | MC | Host beside a counter: "$85 billion emergency line" for AIG | aig_headquarters_2008
74@trillions | K | "AIG had insured mortgage bonds without holding the collateral to back them." |
74@swaps | D | AIG's credit default swap exposure, shown as a stack of paper derivatives | aig_headquarters_2008
74@historian | PP | Ben Bernanke's portrait: the Great Depression historian | ben_bernanke_portrait_2008
75 | K | "He believed the banking system was hours from total paralysis." |
75@On | S2 | Paulson and Bernanke in Pelosi's Capitol office, September 18, 2008 | henry_paulson_ben_bernanke_capitol
75@Congressional | ST | Host beside "both parties, around one table" | henry_paulson_ben_bernanke_capitol
75@delivered | K | "'If we don't do this, we may not have an economy on Monday.'" |
76 | HC | Host: Paulson's draft Treasury bill -- Section 8: "non-reviewable... by any court of law" |
76@toxic | K | "It asked Congress for $700 billion to buy toxic mortgage assets." |
76@Decisions | K | "'...non-reviewable... may not be reviewed by any court of law.'" |
76@asking | K | "Seven hundred billion dollars. Zero judicial oversight." |
77 | ST | Host beside "more than fifty to one" against the bailout | capitol_switchboard_jammed_2008
78 | S2 | Mike Pence and Jeb Hensarling lead a House Republican rebellion | pence_hensarling_house_rebellion_2008
78@declared | K | "Rescuing private banks with taxpayer funds: 'an attack on free enterprise.'" |
78@refused | K | "They refused to follow their own Republican president." |
81 | S2 | Paulson drops to one knee before Pelosi: "I didn't know you were Catholic, Hank" | paulson_kneels_pelosi_2008
81@Sensing | K | "Sensing House Democrats might walk away, Paulson dropped to one knee." |
81@Monday | ST | Host beside the TARP vote, broadcast live, a 15-minute clock |
83 | ST | Host beside "95 Democrats" and "133 Republicans" voting NO |
84 | ST | Host beside "228 to 205" -- the House TARP vote fails |
84@trading | K | "The Dow drops 777 points." |
84@vanished | ST | Host beside "$1.2 trillion vanished in a single afternoon" |
85 | HC | Host: terrified by the crash, leaders scrambled to assemble a second package |
85@They | CL | Host beside the sweeteners added: auto racing track subsidies, wooden-arrow tax credits, rum tax exemptions |
85@wide | ST | Host beside "Senate: 74 to 25" | senate_tarp_vote_passes_2008
85@flew | K | "Obama, McCain and Biden all flew back and voted YES." |
85@reversed | ST | Host beside "263 to 171" -- the House passes the revised TARP bill |
86 | K | "Bush signed it into law within hours." |
87 | HC | Host: but Main Street watched the spectacle with fury |
88 | K | "If a worker couldn't pay their mortgage, the bank foreclosed." |
89 | K | "If a giant bank gambled on reckless mortgage debt, the federal government handed them a blank check." |
90 | HC | Host: that resentment set the tone for the coming decade |
91 | CH | Chapter card "Chapter 4: The Bush Crash & Election Night" over a shuttered factory | shuttered_factory_2008
92 | K | "Commercial paper dried up." |
93 | ST | Host beside "nearly 500,000 jobs, then 700,000, then 680,000" lost | layoffs_chart_late_2008
93@Detroit | S2 | GM and Chrysler executives warn they'll run out of cash | gm_chrysler_factory_2008
93@attempted | ST | Host beside "a $14 billion auto loan" | senate_auto_bailout_filibuster_2008
93@refused | K | "The union refused. Senate Republicans filibustered it, 52 to 35." |
93@Fearing | MC | Host beside a counter: "$17.4 billion to GM and Chrysler" |
94 | K | "Conservatives were furious." |
95 | K | "First Wall Street. Now Detroit." |
97 | ST | Host beside "Bush's approval: 25%, the lowest of his presidency" | bush_approval_rating_chart_2008
98 | HC | Host: McCain suspends his campaign, September 24, 2008 |
98@urged | K | "He urged the debate commission to delay the first debate." |
98@backfired | K | "The move backfired." |
99 | HC | Host: McCain's own interview with Katie Couric draws late-night mockery |
99@convened | S2 | Bush's Cabinet Room summit: McCain, Obama, congressional leaders | bush_cabinet_room_summit_2008
99@collapsed | K | "The meeting collapsed into chaos." |
100@senators | HC | Host: McCain sat largely silent, no concrete alternative |
100@warned | K | "'If money isn't loosened up, this sucker could go down.' (Bush)" |
101 | HC | Host: Obama stayed calm, took notes, asked about oversight |
102 | K | "McCain had voted with Bush ninety percent of the time." |
103 | ST | Host beside "69.4 million votes" and "365 electoral votes" | election_night_results_map_2008
103@largest | K | "The largest popular vote total in American history, to that point." |
103@He | K | "He flipped states Democrats had written off for decades." |
104 | ST | Host beside Virginia, Indiana, Ohio, Florida -- states that flipped | election_night_results_map_2008
104@Young | ST | Host beside "young voters: 2 to 1 for Obama" |
105 | MC | Host beside a counter: "21 House seats, 8 Senate seats" gained |
105@evening | G | Globe turns to Chicago; pin on Grant Park, election night |
105@temperature | B | Grant Park crowd erupts as the networks call it, 11pm Eastern | grant_park_celebration_nov2008
105@Reverend | HC | Host: Jesse Jackson and Oprah Winfrey weep in the crowd |
105@Obama | K | "Obama walked onto the stage with his family." |
105@addressed | K | "'...tonight is your answer.' (Obama, Grant Park)" |
106 | HC | Host: behind the scenes, the economic briefings were terrifying |
107 | HC | Host: Rahm Emanuel, a bare-knuckle veteran, becomes Chief of Staff | rahm_emanuel_wsj_conference_2008
108 | HC | Host: Rahm Emanuel, at a Wall Street Journal conference -- "never let a crisis go to waste" |
110 | B | Obama names Geithner and Summers, Chicago press conference, November 24 | geithner_summers_press_conference_2008
110@Timothy | ST | Host beside "Geithner: NY Fed President" and "Summers: NEC Director" | geithner_summers_press_conference_2008
110@reassuring | K | "Stock futures rose immediately." |
112 | K | "But to populist critics, it looked like the architects back in charge." |
113 | HC | Host: Geithner built the bailouts at the New York Fed |
114 | HC | Host: Summers had pushed the 1999 repeal of Glass-Steagall |
115 | ST | Host beside "$1.2 trillion" (Romer) | romer_summers_memo_2008
116 | ST | Host beside "under $800 billion" (Summers) |
117 | K | "He had no idea what was being planned across town." |
118 | CH | Chapter card "Chapter 5: The Caucus Room Dinner" over the Capitol at night | capitol_night_inauguration_2009
118@Earlier | B | Obama's inauguration, West Front of the Capitol, January 20, 2009 | obama_inauguration_2009
118@estimated | ST | Host beside "nearly two million people" on the Mall | obama_inauguration_2009
118@inaugural | K | "'...the recriminations and worn-out dogmas that have strangled our politics.' (Obama)" |
118@While | B | Fifteen senior Republicans walk into The Caucus Room steakhouse | caucus_room_steakhouse_exterior
118@organized | S2 | Gingrich, Cantor, Ryan and McCarthy sit down at the Caucus Room table | caucus_room_dinner_attendees
118@guests | CL | Host beside who was there: Gingrich, Cantor, Ryan, McCarthy, DeMint, Kyl, Coburn, Corker |
118@lasted | K | "The dinner lasted nearly four hours. The atmosphere was somber." |
119 | ST | Host beside "178 House seats, 41 Senate seats" -- the party's low point |
119@Commentators | K | "Commentators were writing obituaries for the Republican Party." |
120 | PP | Newt Gingrich's portrait: architect of the 1994 revolution | newt_gingrich_portrait_2009
120@Then | K | "Then the conversation shifted to strategy. Gingrich spoke up." |
121 | K | "He understood the ruthless mechanics of legislative warfare." |
122 | K | "Warfare." |
123 | S2 | Cantor, Ryan and McCarthy -- the "Young Guns" -- lay out the strategy | cantor_ryan_mccarthy_young_guns
123@worked | HC | Host: if Republicans cooperated, Obama would get all the credit |
124 | K | "Obama would get all the credit -- a dominant Democratic majority for a generation." |
125 | K | "The only path back to power was total, unified resistance." |
128 | ST | Host beside "20 million daily listeners" (Limbaugh) | rush_limbaugh_radio_studio_2009
128@preceding | HC | Host: conservative talk radio had enforced party discipline for a decade |
128@Four | K | "'I hope he fails.' (Limbaugh, four days before the inauguration)" |
129 | HC | Host: the Caucus Room strategy aligned directly with that megaphone |
129@If | K | "If lawmakers wavered, radio hosts would brand them sellouts." |
130 | CL | Host beside the first two priorities: block Geithner, oppose the stimulus |
130@Third | CL | Host beside the last two: attack vulnerable Democrats, retake Congress by 2012 |
130@Frank | HC | Host: Luntz called it a candid talk, not a conspiracy -- the outcome was the same |
131 | K | "The lawmakers walked out with a clear blueprint." |
133 | K | "The divide had already hardened into concrete." |
134 | CH | Chapter card "Chapter 6: The $787 Billion Battle" over the Capitol dome | us_capitol_dome_2009
135 | ST | Host beside "losing 800,000 jobs a month" and "foreclosures up 81%" | foreclosure_sign_2009
136 | K | "A price tag near $820 billion. Obama wanted Republican buy-in." |
137 | MC | Host beside a counter: "$288 billion of the $820 billion in tax cuts" |
137@It | HC | Host: the Making Work Pay credit -- $400 single, $800 for couples |
137@Obama | K | "Obama: he had included their ideas, and was open to more." |
138 | S2 | Eric Cantor hands Obama an all-tax-cuts alternative plan | eric_cantor_house_whip_2009
138@attack | HC | Host: Republicans rose one by one, calling it a liberal spending grab bag |
138@pushed | K | "Obama pushed back, defending investment in roads and energy." |
139 | K | "Four days earlier, Obama had already given them a blunt reminder." |
140 | K | "'I won.' (Obama, to Cantor)" |
141 | B | Boehner announces he'll tell every House Republican to vote NO | boehner_announces_no_vote_2009
141@legislation | K | "Boehner: a waste of taxpayer money, piling debt onto future generations." |
142 | S2 | Boehner slams the 1,100-page bill on the lectern, House floor | boehner_slams_bill_house_floor_jan2009
142@shouted | K | "'Can anyone tell me what this bill will do for the economy?' (Boehner)" |
143 | ST | Host beside "244 Democrats YES, 11 Blue Dogs NO" |
143@discipline | HC | Host: on the Republican side, the whip operation held with total discipline |
144 | ST | Host beside "177 Republicans NO" |
144@zero | K | "Zero Republicans voted YES." |
144@Kennedy | HC | Host: Ted Kennedy was absent, fighting terminal brain cancer |
145 | PP | Mitch McConnell's portrait: party discipline in the Senate | mitch_mcconnell_portrait_2009
145@warned | K | "McConnell: bipartisan cover would guarantee Democratic dominance." |
146 | S2 | Specter, Collins and Snowe negotiate with White House aides | specter_collins_snowe_negotiations_2009
146@demanded | K | "The three moderates demanded deep spending cuts as the price of their votes." |
146@forced | MC | Host beside a counter: "more than $100 billion stripped out" |
147 | ST | Host beside "$787 billion, down from $820 billion" |
148 | ST | Host beside "the package: $787 billion" and "Senate: 60 to 38" |
148@Back | K | "Back home, conservative activists attacked the three senators as traitors." |
149 | K | "Within two months, Specter switched his registration to Democrat." |
150 | B | Arlen Specter switches parties, months later | specter_switches_parties_2009
153 | K | "Zero Republican votes in the House. Three in the Senate." |
154 | CH | Chapter card "Chapter 7: The Stimulus Signed & the Spark" over the Denver Museum | obama_denver_signing_arra_feb2009
154@Inside | HC | Host: Obama signs the Recovery Act, Denver Museum of Nature and Science, February 17, 2009 |
154@Public | MC | Host beside a counter: "$787 billion, Public Law 111-5" |
154@April | HC | Host: $8 a week, through the Making Work Pay credit |
155 | CL | Host beside where it went: $53B to states, $100B+ to infrastructure |
155@Unemployment | ST | Host beside "+$25 a week" in extended jobless benefits |
155@nonpartisan | ST | Host beside "1.6 to 3.3 million jobs saved" (Congressional Budget Office) |
155@Yet | K | "Politically, the stimulus was a disaster for the White House." |
155@In | HC | Host: George W. Bush's 2008 stimulus check -- $600 mailed directly to taxpayers (Treasury record) |
156 | CMP | Side by side: Bush's 2008 mailed checks / Obama's spread-out weekly withholding |
157 | K | "People opened the envelope, saw the cash, and knew Washington sent it." |
158 | HC | Host: behavioral economists bet people would save a lump check, not spend it |
158@deposit | K | "A lump check gets saved or spent on debt, not spent in stores." |
158@force | K | "The administration dripped the tax cut out, roughly $8 a week." |
159 | ST | Host beside "$8 a week single, $16 a week for couples" |
160 | ST | Host beside "12% thought their taxes were cut" though "95% got the credit" |
160@Worse | D | The Romer-Bernstein chart: unemployment projected to peak under 8% | romer_bernstein_chart_2009
161 | K | "The projection was based on flawed early data." |
162 | ST | Host beside "unemployment breaks 10%" and "15 million searching for work" | unemployment_line_2009
162@Republicans | ST | Host beside the real Romer-Bernstein chart, redrawn from its own published numbers |
162@Democrats | K | "Democrats: without the stimulus, it would have hit twelve or thirteen percent." |
163 | K | "But explaining why things would have been worse is a losing argument." |
164 | HC | Host: a Florida highway project becomes a punchline -- the "turtle tunnel" |
164@cited | K | "Grants for studying swine odor. Grants for theater renovations." |
164@Meanwhile | B | Orange "Recovery Act" signs along an American highway | recovery_act_highway_signs_2009
164@struggling | HC | Host: in struggling industrial towns, those orange signs became magnets for anger |
165 | K | "Most Americans never noticed the $8 a week." |
166 | K | "An $800 billion bill, passed on pure party lines." |
167 | K | "The post-partisan era was dead before its first month ended." |
168 | HC | Host: Rick Santelli's live CNBC rant -- "The government is promoting bad behavior!" |
169 | S2 | Shouting traders in colored jackets surround Santelli | cme_floor_traders_cheer_2009
169@shouted | K | "'The government is promoting bad behavior!' (Santelli)" |
171 | K | "'...an extra bathroom and can't pay their bills?' (Santelli)" |
172 | S2 | Floor traders cheer Santelli's "Chicago Tea Party" call | cme_floor_traders_cheer_2009
173 | K | "'...I'm going to start organizing!' (Santelli)" |
174 | K | "The clip went viral within hours." |
175 | B | Tea Party organizers: Jenny Beth Martin, Mark Meckler, Keli Carender | tea_party_founders_2009
175@tinder | K | "The spark had caught the tinder." |
176 | K | "The panic had been halted. A political fire was about to consume the country." |
177 | HC | Host: next episode -- AIG's bonuses, the town halls, the health care fight |
177@enraged | K | "Enraged voters swarm congressional town halls with pitchforks and homemade signs." |
177@bets | K | "Barack Obama bets his entire presidency on American health care." |
"""


def load_sentences():
    out = {}
    for line in (HERE / 'scratch' / 'sentences.txt').read_text(encoding='utf8').splitlines():
        m = re.match(r'\s*(\d+)\s+([\d.]+)\s+(.*)', line)
        if m:
            out[int(m.group(1))] = (float(m.group(2)), m.group(3))
    return out


def clock(t):
    return f'{int(t // 60)}:{int(t % 60):02d}'


def main():
    sents = load_sentences()
    words = json.loads((HERE / 'audio' / 'voice.tight.words.json').read_text(encoding='utf8'))
    end = float(words[-1]['end'])
    requests = json.loads((HERE / 'assets' / 'requests.json').read_text(encoding='utf8'))['requests']
    names = {r['name'] for r in requests}
    norm = lambda w: re.sub(r'[^a-z]', '', w.lower())
    problems = []
    rows = []
    for line in ROWS.strip().splitlines():
        s, kind, what, assets = [p.strip() for p in line.split('|', 3)]
        num, _, anchor = s.partition('@')
        rows.append((int(num), kind, what, [a.strip() for a in assets.split(',') if a.strip()], anchor))

    def start_of(s, anchor):
        t0 = sents[s][0]
        if not anchor:
            return t0, ' '.join(sents[s][1].split()[:7])
        for k, w in enumerate(words):
            if w['start'] >= t0 - 0.05 and norm(w['word']) == norm(anchor):
                return w['start'], ' '.join(x['word'] for x in words[k:k + 7])
        problems.append(f'sentence {s}: word {anchor} not found')
        return t0, ''

    for i, (s, kind, what, assets, anchor) in enumerate(rows):
        if kind not in KINDS:
            problems.append(f'unknown type {kind} at sentence {s}')
        if s not in sents:
            problems.append(f'no sentence {s}')
        if i and s < rows[i - 1][0]:
            problems.append(f'sentence {s} is before the previous row')
        if i and s == rows[i - 1][0] and not anchor:
            problems.append(f'sentence {s} starts two scenes; give the second a word anchor like {s}@word')
        for a in assets:
            if a not in names:
                problems.append(f'sentence {s}: no request named {a}')
    for i in range(3, len(rows)):
        if len({r[1] for r in rows[i - 3:i + 1]}) == 1:
            problems.append(f'four {rows[i][1]} scenes in a row ending at sentence {rows[i][0]}')
    if problems:
        sys.exit(chr(10).join(problems))

    # 1. scenes with times
    scenes = []
    for i, (s, kind, what, assets, anchor) in enumerate(rows):
        t0, first = start_of(s, anchor)
        t1 = start_of(rows[i + 1][0], rows[i + 1][4])[0] if i + 1 < len(rows) else end
        ch = max(k for k, v in CHAPTERS.items() if v[1] <= s)
        scenes.append({'s': s, 't0': t0, 't1': t1, 'kind': kind, 'what': what, 'assets': assets, 'first': first, 'ch': ch, 'cont': False, 'anchor': anchor})

    # 2. cut long scenes: at most 6.5 s in the opening 90 s, 13 s elsewhere, so the picture or the line changes
    starts = sorted((v[0], k) for k, v in sents.items())
    out = []
    for sc in scenes:
        dur = sc['t1'] - sc['t0']
        limit = 6.5 if sc['t0'] < 90 else 12
        if dur <= limit or sc['kind'] == 'CH':
            out.append(sc)
            continue
        per = 6.0 if sc['t0'] < 90 else 9.5
        inside = [(t, n) for t, n in starts if sc['t0'] + 1.5 < t < sc['t1'] - 1.5]
        cuts, part_start = [], sc['t0']
        for i, (t, n) in enumerate(inside):
            nxt = inside[i + 1][0] if i + 1 < len(inside) else sc['t1']
            if t - part_start >= per or nxt - part_start > 13.5:
                cuts.append((t, n))
                part_start = t
        cuts = sorted(set(cuts))
        bounds = [(sc['t0'], None)] + cuts
        pics = sc['assets']
        for j, (bt, bn) in enumerate(bounds):
            nxt = bounds[j + 1][0] if j + 1 < len(bounds) else sc['t1']
            if j == 0:
                out.append({**sc, 't1': nxt})
                continue
            kind = sc['kind']
            what = sc['what']
            if kind == 'K':
                what = 'Next line on screen: "' + ' '.join(sents[bn][1].split()[:9]) + '..."'
            elif kind in ('B', 'PP', 'H'):
                what = 'Continues: ' + ('the next picture' if len(pics) > j else 'a slow second view of the same picture, or a mark drawn on it') + f' ({sc["what"][:60]})'
            else:
                kind = 'H' if pics else 'HC'
                what = f'Host beside the picture while she goes on ({sc["what"][:60]})'
            extra = [pics[j]] if len(pics) > j else (pics[-1:] if pics else [])
            out.append({'s': bn, 't0': bt, 't1': nxt, 'kind': kind, 'what': what, 'assets': extra, 'first': ' '.join(sents[bn][1].split()[:7]), 'ch': sc['ch'], 'cont': True, 'anchor': ''})
    scenes = out

    used = {a for sc in scenes for a in sc['assets']}
    unused = sorted(names - used)
    lines = []
    last_ch = 0
    long_left = []
    for i, sc in enumerate(scenes, 1):
        if sc['ch'] != last_ch:
            lines.append(f"| | | | **Chapter {sc['ch']}: {CHAPTERS[sc['ch']][0]}** | | |")
            last_ch = sc['ch']
        lines.append(f"| s{i:03d} | {clock(sc['t0'])} | {sc['first']}... | {KINDS[sc['kind']]} | {sc['what']} | {', '.join(sc['assets']) or '-'} |")
        if sc['t1'] - sc['t0'] > 14 and sc['kind'] != 'CH':
            long_left.append((f's{i:03d}', round(sc['t1'] - sc['t0'], 1)))
    per = {}
    for r in requests:
        per.setdefault(r['chapter'], [0, 0, 0])
        per[r['chapter']][0] += 1
        per[r['chapter']][1] += r['name'] in used
        per[r['chapter']][2] += r['use'] != 'image'
    nl = chr(10)
    header = '| Chapter | Requested | Used in the plan | Maps and documents among them |' + nl + '|---|---|---|---|'
    assets_table = header + nl + nl.join(f'| {c} | {a} | {b} | {d} |' for c, (a, b, d) in per.items())
    kinds = {}
    for sc in scenes:
        kinds[sc['kind']] = kinds.get(sc['kind'], 0) + 1
    n = len(scenes)
    stats = ', '.join(f'{k} {v}' for k, v in sorted(kinds.items(), key=lambda kv: -kv[1]))
    plan = (HERE / 'plan_head.md').read_text(encoding='utf8')
    plan = plan.replace('{{SCENE_COUNT}}', str(n)).replace('{{AVG}}', f'{end / n:.1f}').replace('{{STATS}}', stats)
    plan = plan.replace('{{LONG}}', ', '.join(f'{a} ({b} s)' for a, b in long_left) or 'none')
    table = '| Id | Time | Narration (first words) | Layout / template | What we see | Pictures |' + nl + '|---|---|---|---|---|---|' + nl + nl.join(lines)
    plan = plan.replace('{{GLOBES}}', str(kinds.get('G', 0))).replace('{{SCENES}}', table).replace('{{ASSETS}}', assets_table)
    plan = plan.replace('{{UNUSED}}', f'{len(unused)} of {len(names)}' + (': ' + ', '.join(unused) if unused else ''))
    (HERE / 'plan.md').write_text(plan, encoding='utf8')
    print(f'{n} scenes, average {end / n:.1f} s, {len(unused)} requests unused; still over 14 s: {long_left}')
    return scenes


if __name__ == '__main__':
    main()
