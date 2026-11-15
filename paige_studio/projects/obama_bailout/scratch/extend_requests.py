import json

path = '../assets/requests.json'
d = json.load(open(path))
existing_ids = [int(r['id'][1:]) for r in d['requests']]
next_id = max(existing_ids) + 1

new = [
 # Cold open (ch 1)
 ('west_wing_colonnade_nov2016', 'White House West Wing colonnade, exterior, daytime', 'cold_open', 1, 'image', 'Cold open: Trump arrives for the transition meeting', ['West Wing colonnade White House photo', 'White House exterior colonnade Official photo']),
 ('trump_birther_rally_2016', 'Donald Trump at a 2016 campaign rally podium', 'cold_open', 1, 'image', 'Cold open: the birther-claim career beat', ['Donald Trump 2016 campaign rally podium', 'Trump rally 2016 Reuters AP']),
 # Chapter 1 (ch 2)
 ('obama_2008_campaign_portrait', 'Barack Obama official 2008 campaign portrait', 'chapter_1', 2, 'portrait', 'Ch1: Iowa intro', ['Barack Obama 2008 campaign official photo', 'Obama 2008 portrait Senate']),
 ('plouffe_obama_field_office_2008', 'David Plouffe and Obama campaign staff in a field office, 2008', 'chapter_1', 2, 'image', 'Ch1: field operation and Pennsylvania tracking polls', ['David Plouffe Obama 2008 campaign field office', 'Obama 2008 campaign headquarters Chicago']),
 ('iowa_caucus_results_board_2008', 'Iowa Democratic caucus results board or tally, January 2008', 'chapter_1', 2, 'image', 'Ch1: caucus night results', ['Iowa caucus 2008 results Des Moines', 'Iowa Democratic caucus night 2008 tally']),
 ('edwards_clinton_obama_debate_2008', 'John Edwards, Hillary Clinton and Barack Obama on a 2008 primary debate stage', 'chapter_1', 2, 'image', 'Ch1: Iowa finish', ['2008 Democratic primary debate Edwards Clinton Obama', 'Iowa Democratic debate stage 2008']),
 ('obama_south_carolina_rally_2008', 'Barack Obama at a South Carolina primary rally, January 2008', 'chapter_1', 2, 'image', 'Ch1: South Carolina win', ['Obama South Carolina primary rally 2008', 'Obama South Carolina victory speech 2008']),
 ('obama_philadelphia_speech_draft_2008', 'Obama working late at the Sheraton Society Hill hotel, Philadelphia, March 2008', 'chapter_1', 2, 'image', 'Ch1: drafting the race speech', ['Obama Sheraton Society Hill Philadelphia 2008', 'Obama race speech preparation 2008']),
 ('wright_national_press_club_2008', 'Reverend Jeremiah Wright at the National Press Club, Washington, April 28 2008', 'chapter_1', 2, 'image', 'Ch1: Wright returns', ['Jeremiah Wright National Press Club 2008', 'Wright press club speech April 2008']),
 ('obama_press_conference_cuts_wright_2008', 'Barack Obama at an emergency press conference, North Carolina, April 2008', 'chapter_1', 2, 'image', "Ch1: Obama cuts ties with Wright", ['Obama press conference North Carolina April 2008 Wright', 'Obama severs ties Wright 2008']),
 ('obama_sf_fundraiser_bitter_clingers_2008', 'Barack Obama speaking at a private San Francisco fundraiser, April 2008', 'chapter_1', 2, 'image', 'Ch1: bitter clingers remark', ['Obama San Francisco fundraiser 2008', 'Obama private fundraiser April 2008']),
 ('hillary_clinton_2008_campaign', 'Hillary Clinton campaigning, 2008 primary', 'chapter_1', 2, 'image', "Ch1: Clinton seizes on bitter remark", ['Hillary Clinton 2008 primary campaign trail', 'Hillary Clinton 2008 campaign photo']),
 ('mccain_2008_campaign_trail', 'John McCain campaigning, 2008 general election', 'chapter_1', 2, 'image', 'Ch1: McCain attacks bitter remark', ['John McCain 2008 campaign trail photo', 'McCain 2008 campaign event']),
 ('obama_clinton_debate_philadelphia_2008', 'Obama and Clinton debate stage, National Constitution Center, April 16 2008', 'chapter_1', 2, 'image', 'Ch1: ABC debate', ['Obama Clinton debate Philadelphia April 2008', 'ABC News Democratic debate 2008 Gibson Stephanopoulos']),
 ('obama_denver_invesco_field_2008', 'Barack Obama accepts the nomination at Invesco Field, Denver, August 28 2008', 'chapter_1', 2, 'image', 'Ch1: Denver acceptance speech', ['Obama Invesco Field acceptance speech 2008', 'Obama Denver nomination 2008 Greek columns']),
 # Chapter 2 (ch 3)
 ('mccain_vietnam_pow_photo', 'John McCain as a Vietnam prisoner of war or Navy portrait', 'chapter_2', 3, 'portrait', 'Ch2: McCain bio', ['John McCain Vietnam POW photo Navy', 'John McCain Hanoi Hilton POW']),
 ('mccain_strategists_schmidt_davis_2008', 'Steve Schmidt and Rick Davis, McCain campaign strategists, 2008', 'chapter_2', 3, 'image', 'Ch2: VP pick deliberations', ['Steve Schmidt Rick Davis McCain campaign 2008', 'McCain 2008 campaign strategists photo']),
 ('sarah_palin_governor_portrait_2008', 'Sarah Palin official Governor of Alaska portrait, 2008', 'chapter_2', 3, 'portrait', 'Ch2: Palin introduced', ['Sarah Palin Governor Alaska official portrait 2008', 'Sarah Palin 2008 governor photo']),
 ('mccain_palin_dayton_announcement_2008', 'McCain introduces Sarah Palin, Nutter Center, Dayton Ohio, August 29 2008', 'chapter_2', 3, 'image', 'Ch2: VP announcement', ['McCain Palin announcement Dayton Ohio 2008', 'McCain introduces Palin running mate 2008']),
 ('rnc_delegates_2008_convention', 'RNC 2008 delegates on the convention floor, St Paul Minnesota', 'chapter_2', 3, 'image', 'Ch2: Drill baby drill chant', ['RNC 2008 convention floor delegates', 'Republican National Convention 2008 St Paul']),
 ('palin_rally_crowd_2008', 'Sarah Palin campaign rally crowd, fall 2008', 'chapter_2', 3, 'image', 'Ch2: populist rally anger', ['Sarah Palin 2008 rally crowd photo', 'Palin campaign rally October 2008']),
 ('palin_couric_interview_2008', 'Sarah Palin interviewed by Katie Couric, CBS News, September 2008', 'chapter_2', 3, 'image', 'Ch2: Couric interview', ['Sarah Palin Katie Couric interview 2008 CBS', 'Palin Couric interview screenshot 2008']),
 ('palin_biden_debate_2008', 'Sarah Palin and Joe Biden, vice presidential debate, St Louis, October 2 2008', 'chapter_2', 3, 'image', 'Ch2: VP debate', ['Palin Biden vice presidential debate 2008 St Louis', 'Palin Biden debate stage 2008']),
 # Chapter 3 (ch 4)
 ('henry_paulson_wall_street_ceos_fed_ny_2008', 'Henry Paulson meeting Wall Street CEOs, Federal Reserve Bank of New York, September 2008', 'chapter_3', 4, 'image', 'Ch3: Lehman weekend summit', ['Henry Paulson Wall Street CEOs Federal Reserve New York 2008', 'Paulson Lehman weekend meeting September 2008']),
 ('paulson_barclays_darling_phone_2008', 'Henry Paulson and Alistair Darling, Barclays Lehman deal, September 2008', 'chapter_3', 4, 'portrait', 'Ch3: Barclays deal collapses', ['Alistair Darling Paulson Barclays Lehman 2008', 'Alistair Darling Chancellor 2008 photo']),
 ('reserve_primary_fund_broke_buck_2008', 'Reserve Primary Fund news coverage, broke the buck, September 2008', 'chapter_3', 4, 'image', 'Ch3: money market panic', ['Reserve Primary Fund broke the buck 2008', 'money market fund crisis September 2008 news']),
 ('aig_headquarters_2008', 'AIG headquarters building, New York, 2008', 'chapter_3', 4, 'image', 'Ch3: AIG rescue', ['AIG headquarters New York photo 2008', 'American International Group building 2008']),
 ('ben_bernanke_portrait_2008', 'Federal Reserve Chairman Ben Bernanke official portrait, 2008', 'chapter_3', 4, 'portrait', 'Ch3: Bernanke the historian', ['Ben Bernanke Federal Reserve official portrait 2008', 'Ben Bernanke Fed chairman photo 2008']),
 ('pence_hensarling_house_rebellion_2008', 'Mike Pence and Jeb Hensarling, House Republicans, 2008', 'chapter_3', 4, 'image', 'Ch3: conservative TARP rebellion', ['Mike Pence Jeb Hensarling 2008 Congress photo', 'House Republican conference 2008 TARP revolt']),
 ('house_tarp_vote_fails_2008', 'House floor vote tally, TARP bill fails 228-205, September 29 2008', 'chapter_3', 4, 'image', 'Ch3: first TARP vote fails', ['House TARP vote fails September 29 2008', 'C-SPAN House vote board TARP 2008']),
 ('house_tarp_vote_passes_2008', 'House floor vote tally, revised TARP bill passes 263-171, October 3 2008', 'chapter_3', 4, 'image', 'Ch3: second TARP vote passes', ['House TARP vote passes October 3 2008', 'C-SPAN House vote board TARP revised 2008']),
 # Chapter 4 (ch 5)
 ('shuttered_factory_2008', 'A shuttered American factory, 2008 recession', 'chapter_4', 5, 'image', 'Ch4 opener: credit freeze hits Main Street', ['shuttered factory 2008 recession photo', 'closed American factory financial crisis 2008']),
 ('gm_chrysler_factory_2008', 'General Motors or Chrysler factory floor, 2008', 'chapter_4', 5, 'image', 'Ch4: auto industry crisis', ['General Motors factory 2008 photo', 'Chrysler plant 2008 financial crisis']),
 ('bush_approval_rating_chart_2008', 'Chart or data source for George W Bush approval rating, 2008', 'chapter_4', 5, 'document', 'Ch4: Bush approval collapse (source chart)', ['Gallup George W Bush approval rating 2008', 'Bush approval rating chart October 2008']),
 ('mccain_suspends_campaign_2008', 'John McCain press conference suspending his campaign, September 24 2008', 'chapter_4', 5, 'image', 'Ch4: McCain suspends campaign', ['McCain suspends campaign press conference 2008', 'McCain campaign suspension announcement September 2008']),
 ('mccain_couric_interview_2008', 'John McCain interviewed by Katie Couric, New York, September 2008', 'chapter_4', 5, 'image', 'Ch4: Couric interview mockery', ['McCain Katie Couric interview 2008', 'McCain CBS interview September 2008']),
 ('bush_cabinet_room_summit_2008', 'President Bush, McCain, Obama and congressional leaders, Cabinet Room summit, September 2008', 'chapter_4', 5, 'image', 'Ch4: Cabinet Room summit collapses', ['Bush Cabinet Room summit McCain Obama 2008', 'White House bailout summit September 2008']),
 ('obama_election_night_2008', 'Barack Obama on election night, November 4 2008', 'chapter_4', 5, 'image', 'Ch4: election night win', ['Obama election night 2008 photo', 'Obama wins election November 2008']),
 ('rahm_emanuel_wsj_conference_2008', 'Rahm Emanuel speaking at a Wall Street Journal CEO conference, November 19 2008', 'chapter_4', 5, 'image', 'Ch4: never let a crisis go to waste', ['Rahm Emanuel Wall Street Journal conference 2008', 'Rahm Emanuel never waste a crisis speech']),
 ('geithner_summers_press_conference_2008', 'Obama announces Geithner and Summers, Chicago press conference, November 24 2008', 'chapter_4', 5, 'image', 'Ch4: economic team announced', ['Obama Geithner Summers press conference 2008', 'Obama economic team announcement Chicago 2008']),
 # Chapter 5 (ch 6)
 ('capitol_night_inauguration_2009', 'US Capitol at night, January 20 2009', 'chapter_5', 6, 'image', 'Ch5 opener: inauguration night', ['US Capitol night January 2009 inauguration', 'Capitol building night photo 2009']),
 ('obama_inauguration_2009', 'Barack Obama taking the oath of office, West Front of the Capitol, January 20 2009', 'chapter_5', 6, 'image', 'Ch5: inauguration', ['Obama inauguration oath of office 2009', 'Obama inaugural address West Front Capitol 2009']),
 ('caucus_room_dinner_attendees', 'Group photo or composite of Republican lawmakers at the Caucus Room dinner, January 2009', 'chapter_5', 6, 'image', 'Ch5: the dinner attendees', ['Newt Gingrich Eric Cantor Paul Ryan 2009 Republicans', 'Caucus Room dinner attendees Robert Draper']),
 ('newt_gingrich_portrait_2009', 'Newt Gingrich official or press portrait, circa 2009', 'chapter_5', 6, 'portrait', 'Ch5: Gingrich strategy', ['Newt Gingrich portrait 2009', 'Newt Gingrich official photo']),
 ('cantor_ryan_mccarthy_young_guns', 'Eric Cantor, Paul Ryan and Kevin McCarthy, the Young Guns, 2009', 'chapter_5', 6, 'image', 'Ch5: Young Guns strategy', ['Eric Cantor Paul Ryan Kevin McCarthy Young Guns', 'Young Guns Republicans 2009 2010 book photo']),
 ('rush_limbaugh_radio_studio_2009', 'Rush Limbaugh in his radio studio, circa 2009', 'chapter_5', 6, 'image', 'Ch5: I hope he fails', ['Rush Limbaugh radio studio photo', 'Rush Limbaugh 2009 broadcast']),
 # Chapter 6 (ch 7)
 ('us_capitol_dome_2009', 'US Capitol dome exterior, daytime, 2009', 'chapter_6', 7, 'image', 'Ch6 opener', ['US Capitol dome daytime photo 2009', 'Capitol building exterior 2009']),
 ('foreclosure_sign_2009', 'Foreclosure sign on an American house, 2009', 'chapter_6', 7, 'image', 'Ch6: foreclosures up 81%', ['foreclosure sign house 2009 photo', 'foreclosure crisis 2009 lawn sign']),
 ('eric_cantor_house_whip_2009', 'Eric Cantor, House Republican Whip, press conference, 2009', 'chapter_6', 7, 'image', 'Ch6: Cantor alternative plan', ['Eric Cantor House Whip 2009 press conference', 'Eric Cantor stimulus alternative plan 2009']),
 ('boehner_announces_no_vote_2009', 'John Boehner at the microphones announcing a no vote, January 2009', 'chapter_6', 7, 'image', 'Ch6: Boehner announces NO', ['John Boehner press conference stimulus 2009', 'Boehner announces no vote January 2009']),
 ('mitch_mcconnell_portrait_2009', 'Mitch McConnell official Senate portrait, circa 2009', 'chapter_6', 7, 'portrait', 'Ch6: Senate discipline', ['Mitch McConnell Senate official portrait 2009', 'Mitch McConnell photo 2009']),
 ('specter_collins_snowe_negotiations_2009', 'Arlen Specter, Susan Collins and Olympia Snowe, Senate negotiations, February 2009', 'chapter_6', 7, 'image', 'Ch6: the three moderates', ['Arlen Specter Susan Collins Olympia Snowe 2009', 'Senate moderates stimulus negotiations 2009']),
 ('specter_switches_parties_2009', 'Arlen Specter announcing his party switch, April 2009', 'chapter_6', 7, 'image', 'Ch6: Specter switches parties', ['Arlen Specter switches to Democrat 2009', 'Specter party switch press conference 2009']),
 # Chapter 7 (ch 8)
 ('bush_2008_stimulus_check', 'A 2008 US Treasury economic stimulus check mailed to taxpayers', 'chapter_7', 8, 'document', 'Ch7: 2008 checks vs 2009 withholding', ['2008 stimulus check Treasury photo', 'economic stimulus payment check 2008']),
 ('withholding_table_irs_2009', '2009 IRS payroll withholding table, Making Work Pay credit', 'chapter_7', 8, 'document', 'Ch7: withholding tables adjusted', ['IRS withholding table 2009 Making Work Pay', '2009 payroll tax withholding adjustment']),
 ('romer_bernstein_chart_2009', 'The Romer-Bernstein January 2009 chart projecting unemployment with and without the stimulus', 'chapter_7', 8, 'document', 'Ch7: the unemployment projection chart', ['Romer Bernstein unemployment chart 2009', 'Obama stimulus unemployment projection chart January 2009']),
 ('unemployment_line_2009', 'Unemployment office line or job seekers, 2009', 'chapter_7', 8, 'image', 'Ch7: unemployment breaks 10%', ['unemployment line 2009 photo', 'job seekers unemployment office 2009']),
 ('turtle_tunnel_florida_2009', 'Wildlife underpass construction project in Florida mocked as the turtle tunnel, stimulus funded', 'chapter_7', 8, 'image', 'Ch7: turtle tunnel mockery', ['turtle tunnel Florida stimulus 2009', 'wildlife underpass Florida highway stimulus']),
 ('recovery_act_highway_signs_2009', 'Orange Recovery Act project funded highway sign, 2009', 'chapter_7', 8, 'image', 'Ch7: orange highway signs', ['Recovery Act highway sign orange 2009', 'Project Funded by American Recovery and Reinvestment Act sign']),
 ('cme_floor_traders_cheer_2009', 'Chicago Mercantile Exchange trading floor, traders cheering, February 2009', 'chapter_7', 8, 'image', 'Ch7: traders cheer Santelli', ['CME trading floor traders 2009', 'Chicago Mercantile Exchange floor photo 2009']),
 ('tea_party_founders_2009', 'Jenny Beth Martin, Mark Meckler or early Tea Party organizers, 2009', 'chapter_7', 8, 'image', 'Ch7: Tea Party forms', ['Jenny Beth Martin Tea Party 2009', 'Tea Party Patriots founders 2009']),
]

for i, (name, need, scene, chapter, use, why, search) in enumerate(new):
    rid = f'r{next_id + i:03d}'
    d['requests'].append({
        'id': rid, 'name': name, 'need': need, 'scene': scene, 'chapter': chapter,
        'use': use, 'why': why, 'search': search, 'status': 'pending',
        'file': f'assets/images/{name}.jpg'
    })

json.dump(d, open(path, 'w'), indent=2)
print('total requests now:', len(d['requests']))
