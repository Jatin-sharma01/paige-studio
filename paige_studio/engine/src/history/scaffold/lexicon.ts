// Word tables for the scaffolder: which set, which stand-in, which prop, which action a script word points to.
// Everything here is a pointer from a spoken word to something the engine can already draw; it states no fact.
import {CAST_PACK} from '../castPack';
import {ROOMS} from '../roomRecipes';
import {EXTERIORS} from '../exteriorRecipes';
import {PROPS} from '../props';
import {ACTIONS} from '../actions';

export const isSet = (k: string) => Object.hasOwn(ROOMS, k) || Object.hasOwn(EXTERIORS, k);
export const isRoomKind = (k: string) => Object.hasOwn(ROOMS, k);
export const isPack = (k: string) => Object.hasOwn(CAST_PACK, k);
export const isProp = (k: string) => Object.hasOwn(PROPS, k);
export const isAction = (k: string) => ACTIONS.includes(k);

// Ordered. The first rule whose words are spoken wins; its list is the order of preference when a set is already
// used too often. tv_studio is deliberately absent: a presenter set is not a scene.
// `weak` rules point from a topic word (jobs, families, banks) to a room; they never stage a named real person, only unnamed groups.
// A verb form that happens to match a place rule ("manufactured the virus", "ruled", "flew") is not a place word.
export const VERB_MATCH = /^(negotiat\w*|testif\w*|investigat\w*|sued|ruled|manufactur\w*|flew|indict\w*|arrest\w*|evict\w*|drill\w*|marched|voted|spoke|addressed|moderat\w*|lending|auto\w*|plants?)$/;
export const SET_RULES: {re: RegExp; sets: string[]; weak?: boolean}[] = [
  {re: /\boval office\b/, sets: ['oval_office', 'cabinet_room']},
  {re: /\b(rose garden|west wing|white house|executive mansion)\b/, sets: ['executive_mansion', 'oval_office', 'cabinet_room']},
  {re: /\b(press briefing|briefing room|press secretary|spokesman|spokeswoman)\b/, sets: ['press_briefing_room', 'newsroom']},
  {weak: true, re: /\b(cabinet|advisers|advisors|economic team|transition team|negotiat|summit|closed door)\w*/, sets: ['cabinet_room', 'war_room', 'boardroom']},
  {re: /\b(debate|moderat\w+)\b/, sets: ['debate_stage', 'rally_stadium']},
  {re: /\b(senate|senators?)\b/, sets: ['senate_floor', 'hearing_room', 'capitol_dome']},
  {re: /\b(hearings?|testif\w+|committee|subpoena\w*|investigat\w+)\b/, sets: ['hearing_room', 'senate_floor', 'courtroom']},
  {re: /\b(supreme court|justices?)\b/, sets: ['supreme_bench', 'courtroom', 'courthouse_steps']},
  {re: /\b(court|judge|lawsuit|sued|ruled|trial|lawyers?|attorney)\b/, sets: ['courtroom', 'courthouse_steps', 'supreme_bench']},
  {re: /\b(house republicans|house democrats|house vote|the house|congress\w*|lawmakers|capitol hill|legislat\w+|speaker)\b/, sets: ['legislature_chamber', 'capitol_dome', 'senate_floor', 'parliament_benches']},
  {weak: true, re: /\b(federal reserve|the fed|central bank|fed chair)\b/, sets: ['central_bank_hall', 'boardroom', 'cabinet_room']},
  {weak: true, re: /\b(wall street|stocks?|markets?|traders?|investors?|shares|nasdaq|dow|exchange|hedge fund)\b/, sets: ['trading_floor', 'financial_district', 'boardroom']},
  {weak: true, re: /\b(banks?|bankers?|lender\w*|lending|loans?|credit|deposit\w*|depositors?|bailout)\b/, sets: ['bank_lobby', 'central_bank_hall', 'bank_vault', 'boardroom']},
  {weak: true, re: /\b(treasury)\b/, sets: ['cabinet_room', 'central_bank_hall', 'boardroom']},
  {weak: true, re: /\b(executives?|ceos?|board|merger|corporate|insurance|insurer|firm|company|companies)\b/, sets: ['boardroom', 'bank_lobby', 'trading_floor']},
  {re: /\b(factory|factories|plants?|auto\w*|manufactur\w+|carmakers?|assembly line|steel)\b/, sets: ['factory_floor', 'rust_belt_factory']},
  {weak: true, re: /\b(foreclos\w+|mortgages?|homeowners?|housing|neighborhoods?|evict\w+|homes?|houses)\b/, sets: ['suburb_street', 'kitchen_table', 'living_room_tv']},
  {weak: true, re: /\b(families|family|kitchen|household\w*|paychecks?|savings|retire\w+|grocer\w+)\b/, sets: ['kitchen_table', 'living_room_tv', 'diner']},
  {weak: true, re: /\b(main street|small town|town hall|diner|workers|laid off|unemploy\w+|jobs?)\b/, sets: ['main_street_small_town', 'diner', 'factory_floor']},
  {weak: true, re: /\b(television|tv|cable|broadcast\w*|network|anchor|interview\w*|fox news|cnn|msnbc|coverage|news)\b/, sets: ['newsroom', 'living_room_tv', 'press_briefing_room']},
  {weak: true, re: /\b(reporters?|press|journalists?|media|columnists?)\b/, sets: ['press_briefing_room', 'newsroom']},
  {re: /\b(rall(y|ies)|stadium|crowds?)\b/, sets: ['rally_stadium', 'protest_square', 'debate_stage']},
  {weak: true, re: /\b(supporters|speech\w*|addressed|spoke)\b/, sets: ['rally_stadium', 'protest_square', 'debate_stage']},
  {weak: true, re: /\b(campaign\w*|candidates?|nominee|primary|primaries|caucus\w*|running mate|volunteers|field operation|staffers?)\b/, sets: ['campaign_hq', 'rally_stadium', 'polling_place']},
  {weak: true, re: /\b(polls?|ballots?|voters?|voting|voted|election day|turnout)\b/, sets: ['polling_place', 'campaign_hq', 'rally_stadium']},
  {re: /\b(protest\w*|tea party|marches?|marched|demonstrat\w+|occupy)\b/, sets: ['protest_square', 'village_square', 'rally_stadium']},
  {re: /\b(hospitals?|health\w*|doctors?|patients?|medical)\b/, sets: ['hospital_ward']},
  {re: /\b(schools?|teachers?|students?|classrooms?|universit\w+|college)\b/, sets: ['classroom']},
  {re: /\b(airport|flew|flight|plane)\b/, sets: ['airport_lounge', 'airport_apron']},
  {re: /\b(prison|jail|indict\w+|arrest\w+)\b/, sets: ['prison_cell', 'courthouse_steps']},
  {weak: true, re: /\b(military|troops|war|soldiers?|army|iraq|afghanistan)\b/, sets: ['military_base', 'battlefield_open', 'war_room']},
  {re: /\b(farms?|farmers?|rural|ranch\w*|corn)\b/, sets: ['farm_field']},
  {weak: true, re: /\b(ports?|ships?|cargo|tariffs?)\b/, sets: ['port_docks']},
  {re: /\b(border|immigra\w+)\b/, sets: ['border_crossing', 'refugee_road']},
  {re: /\b(motorcade|bus tour|campaign trail)\b/, sets: ['motorcade_road']},
  {weak: true, re: /\b(oil|gas prices|drill\w*)\b/, sets: ['oil_field']},
  {re: /\b(mines?|miners?|coal)\b/, sets: ['mine_entrance']},
  {weak: true, re: /\b(skyline|new york|chicago|downtown|financial district)\b/, sets: ['financial_district', 'skyline_day', 'skyline_night']},
  {weak: true, re: /\b(capitol|washington|congressional|federal)\b/, sets: ['capitol_dome', 'legislature_chamber', 'parliament_square']},
  {re: /\b(church|pastor|sermon|reverend|minister)\b/, sets: ['village_square', 'main_street_small_town']},
];

// Who stands in the scene when the script names a group, not a person. First match per group.
export const ROLE_RULES: {re: RegExp; look: string; female?: boolean}[] = [
  {re: /\b(senators?)\b/, look: 'pack:senator'},
  {re: /\b(house republicans|house democrats|congressmen|representatives|lawmakers|congress|the house|legislators)\b/, look: 'pack:congressman'},
  {re: /\b(congresswomen)\b/, look: 'pack:congresswoman'},
  {re: /\b(treasury|secretary|cabinet|administration|officials?)\b/, look: 'pack:cabinet_minister'},
  {re: /\b(federal reserve|the fed|central bank\w*)\b/, look: 'pack:central_banker'},
  {re: /\b(banks?|bankers?|lenders?|lending)\b/, look: 'pack:banker'},
  {re: /\b(traders?|wall street|stocks?|market)\b/, look: 'pack:trader_with_phones'},
  {re: /\b(investors?|shareholders?)\b/, look: 'pack:investor'},
  {re: /\b(hedge fund)\b/, look: 'pack:hedge_fund_manager'},
  {re: /\b(executives?|ceos?|chief executive)\b/, look: 'pack:ceo'},
  {re: /\b(regulators?|sec\b)/, look: 'pack:regulator'},
  {re: /\b(lobbyists?)\b/, look: 'pack:lobbyist'},
  {re: /\b(homeowners?|borrowers?|mortgage holders?)\b/, look: 'pack:tenant'},
  {re: /\b(landlords?)\b/, look: 'pack:landlord'},
  {re: /\b(auto workers?|workers|factory|laid off)\b/, look: 'pack:worker_blue_collar'},
  {re: /\b(unemployed|jobless)\b/, look: 'pack:unemployed'},
  {re: /\b(retirees|retired|seniors)\b/, look: 'pack:retiree'},
  {re: /\b(teachers?)\b/, look: 'pack:teacher'},
  {re: /\b(students?)\b/, look: 'pack:student'},
  {re: /\b(nurses?)\b/, look: 'pack:nurse'},
  {re: /\b(doctors?)\b/, look: 'pack:doctor'},
  {re: /\b(farmers?)\b/, look: 'pack:farmer'},
  {re: /\b(protesters?|demonstrators?|tea party)\b/, look: 'pack:protester'},
  {re: /\b(activists?|organizers?)\b/, look: 'pack:activist'},
  {re: /\b(union\w*)\b/, look: 'pack:union_leader'},
  {re: /\b(veterans?)\b/, look: 'pack:veteran'},
  {re: /\b(judges?)\b/, look: 'pack:judge'},
  {re: /\b(justices?)\b/, look: 'pack:supreme_court_justice'},
  {re: /\b(prosecutors?)\b/, look: 'pack:prosecutor'},
  {re: /\b(lawyers?|attorneys?)\b/, look: 'pack:defence_lawyer'},
  {re: /\b(police|officers)\b/, look: 'pack:police_officer'},
  {re: /\b(soldiers?|troops)\b/, look: 'pack:soldier_modern'},
  {re: /\b(generals?)\b/, look: 'pack:general_modern'},
  {re: /\b(reporters?|journalists?)\b/, look: 'pack:field_reporter'},
  {re: /\b(anchors?|broadcast\w*|television|cable)\b/, look: 'pack:anchor'},
  {re: /\b(columnists?|commentators?|hosts?)\b/, look: 'pack:columnist'},
  {re: /\b(press secretary|spokesman|spokeswoman)\b/, look: 'pack:press_secretary'},
  {re: /\b(pollsters?|polls?)\b/, look: 'pack:pollster_clipboard'},
  {re: /\b(aides?|advisers?|advisors?|staffers?|staff|team|campaign manager|operatives?)\b/, look: 'pack:aide_with_folder'},
  {re: /\b(governors?)\b/, look: 'pack:governor'},
  {re: /\b(mayors?)\b/, look: 'pack:mayor'},
  {re: /\b(vice president)\b/, look: 'pack:vice_president'},
  {re: /\b(president)\b/, look: 'pack:head_of_state_modern'},
  {re: /\b(diplomats?|ambassadors?)\b/, look: 'pack:diplomat'},
  {re: /\b(pastor|reverend|minister|priest)\b/, look: 'pack:pope_or_bishop'},
  {re: /\b(voters?|americans|electorate|crowds?|supporters|people|citizens|families)\b/, look: 'pack:voter_old'},
  {re: /\b(democrats?|republicans?|party|partisans?|conservatives?|liberals?|gop)\b/, look: 'pack:congressman'},
];

// Fallback stand-in pairs per set: who plausibly stands in each room when the sentence names nobody.
export const SET_CAST: Record<string, string[]> = {
  oval_office: ['pack:head_of_state_modern', 'pack:aide_with_folder'], cabinet_room: ['pack:cabinet_minister', 'pack:aide_with_folder'],
  executive_mansion: ['pack:secret_service', 'pack:aide_with_folder'], legislature_chamber: ['pack:congressman', 'pack:congresswoman'],
  senate_floor: ['pack:senator', 'pack:senator'], hearing_room: ['pack:senator', 'pack:regulator'], courtroom: ['pack:judge', 'pack:defence_lawyer'],
  supreme_bench: ['pack:supreme_court_justice', 'pack:court_clerk'], courthouse_steps: ['pack:prosecutor', 'pack:field_reporter'],
  press_briefing_room: ['pack:press_secretary', 'pack:field_reporter'], newsroom: ['pack:anchor', 'pack:editor'], living_room_tv: ['pack:voter_old', 'pack:voter_young'],
  debate_stage: ['pack:governor', 'pack:senator'], rally_stadium: ['pack:activist', 'pack:voter_young'], campaign_hq: ['pack:aide_with_folder', 'pack:pollster_clipboard'],
  polling_place: ['pack:voter_old', 'pack:voter_young'], trading_floor: ['pack:trader_with_phones', 'pack:investor'], financial_district: ['pack:banker', 'pack:trader_with_phones'],
  bank_lobby: ['pack:banker', 'pack:accountant'], bank_vault: ['pack:banker', 'pack:auditor'], central_bank_hall: ['pack:central_banker', 'pack:regulator'],
  boardroom: ['pack:ceo', 'pack:accountant'], factory_floor: ['pack:worker_blue_collar', 'pack:union_leader'], rust_belt_factory: ['pack:worker_blue_collar', 'pack:union_leader'],
  suburb_street: ['pack:tenant', 'pack:landlord'], kitchen_table: ['pack:tenant', 'pack:retiree'], diner: ['pack:worker_blue_collar', 'pack:retiree'],
  main_street_small_town: ['pack:shopkeeper', 'pack:worker_blue_collar'], hospital_ward: ['pack:nurse', 'pack:doctor'], classroom: ['pack:teacher', 'pack:student'],
  airport_lounge: ['pack:aide_with_folder', 'pack:diplomat'], airport_apron: ['pack:diplomat', 'pack:secret_service'], prison_cell: ['pack:prisoner', 'pack:police_officer'],
  military_base: ['pack:general_modern', 'pack:soldier_modern'], battlefield_open: ['pack:soldier_modern', 'pack:rebel_fighter'], war_room: ['pack:general_modern', 'pack:intelligence_officer'],
  farm_field: ['pack:farmer', 'pack:farmer'], port_docks: ['pack:worker_blue_collar', 'pack:merchant'], border_crossing: ['pack:immigrant_family_parent', 'pack:police_officer'],
  protest_square: ['pack:protester', 'pack:activist'], village_square: ['pack:voter_old', 'pack:shopkeeper'], motorcade_road: ['pack:secret_service', 'pack:bodyguard'],
  oil_field: ['pack:worker_blue_collar', 'pack:tycoon_old_money'], mine_entrance: ['pack:miner', 'pack:union_leader'], skyline_day: ['pack:banker', 'pack:voter_young'],
  skyline_night: ['pack:banker', 'pack:voter_young'], capitol_dome: ['pack:congressman', 'pack:aide_with_folder'], parliament_square: ['pack:congressman', 'pack:diplomat'],
  parliament_benches: ['pack:congressman', 'pack:congresswoman'], refugee_road: ['pack:immigrant_family_parent', 'pack:child'],
};

// verb -> what the actors do. `pair` needs two actors; `hand` passes a prop from the first to the second.
export type ActRule = {re: RegExp; kind: 'solo' | 'pair' | 'hand' | 'enter' | 'exit' | 'speak'; a?: string; b?: string; prop?: string};
export const ACT_RULES: ActRule[] = [
  {re: /\b(shook hands|shake hands|handshake|agreed|deal|struck a deal|reached an agreement|pact|compromise)\b/, kind: 'pair', a: 'handshake'},
  {re: /\b(hugged|embraced|reunited)\b/, kind: 'pair', a: 'hug'},
  {re: /\b(argued|fought|clashed|attacked|blasted|criticized|opposed|furious|angry|shouted at|accused|denounced|battled|bickered)\b/, kind: 'pair', a: 'argue'},
  {re: /\b(handed|gave|passed|delivered|presented|sent|offered|wrote a check|paid|lent|loaned)\b/, kind: 'hand', prop: 'envelope_cash'},
  {re: /\b(signed|signing|signs)\b/, kind: 'solo', a: 'sign_document'},
  {re: /\b(swore|sworn|oath|inaugurat\w+)\b/, kind: 'solo', a: 'take_oath'},
  {re: /\b(voted|vote|cast ballots?)\b/, kind: 'solo', a: 'vote_cast'},
  {re: /\b(counted|counting|tally)\b/, kind: 'solo', a: 'counting_ballots'},
  {re: /\b(called|phoned|dialed|phone call)\b/, kind: 'solo', a: 'phone_call'},
  {re: /\b(read|reading|letter|memo|report)\b/, kind: 'solo', a: 'read_paper'},
  {re: /\b(cash|money|paid|payments?|billion|million)\b/, kind: 'solo', a: 'count_cash'},
  {re: /\b(typed|emailed|wrote|drafted|email)\b/, kind: 'solo', a: 'type_on_laptop'},
  {re: /\b(cheered|celebrated|won|victory|triumph|applaud\w*|roared)\b/, kind: 'solo', a: 'cheer_arms_up'},
  {re: /\b(clapped|applause)\b/, kind: 'solo', a: 'clap'},
  {re: /\b(lost|defeated|collapsed|crashed|panic\w*|plunged|failed|shock\w*)\b/, kind: 'solo', a: 'facepalm'},
  {re: /\b(refused|rejected|declined|blocked|killed|voted down|balked)\b/, kind: 'solo', a: 'shake_head'},
  {re: /\b(warned|whispered|secretly|privately|quietly)\b/, kind: 'solo', a: 'whisper'},
  {re: /\b(demanded|insisted|pressed|pushed|questioned|asked|challenged)\b/, kind: 'solo', a: 'point_at'},
  {re: /\b(shrugged|unsure|unclear|wondered|doubted)\b/, kind: 'solo', a: 'shrug'},
  {re: /\b(walked in|arrived|entered|came in|stepped|showed up|landed|walked into)\b/, kind: 'enter'},
  {re: /\b(left|resigned|walked out|fled|departed|stormed out|quit)\b/, kind: 'exit'},
  {re: /\b(sat|met|meeting|gathered|huddled|convened|seated)\b/, kind: 'solo', a: 'sit'},
  {re: /\b(marched|rallied|protested)\b/, kind: 'solo', a: 'march_in_place'},
  {re: /\b(waited|paced|nervous|worried|anxious|watched)\b/, kind: 'solo', a: 'pace_back_forth'},
  {re: /\b(saluted|honor\w*)\b/, kind: 'solo', a: 'salute'},
  {re: /\b(said|says|told|declared|announced|spoke|speech|addressed|promised|argued that|explained|insisted|vowed|proclaimed|called for|stated|wrote)\b/, kind: 'speak'},
];

// words -> prop exhibits. A prop is shown only for a CONCRETE NOUN the voice says in that shot ("ballot box", "briefcase",
// "megaphone"), never for an abstract word (key, change, debt, rose, signs, safe, tax, file, secret, bubble, crash) and
// never for a time phrase. A figurative use is refused by FIGURATIVE below.
export const PROP_WORDS: [RegExp, string][] = [
  [/\b(ballot box|ballot boxes)\b/, 'ballot_box_slot'], [/\b(voting machines?)\b/, 'voting_machine'], [/\b(ballot papers?|paper ballots?)\b/, 'ballot_paper'],
  [/\b(mortgage papers|loan papers|loan documents)\b/, 'mortgage_papers'], [/\b(for sale signs?|foreclosure signs?)\b/, 'house_for_sale_sign'], [/\b(eviction notices?)\b/, 'eviction_notice'],
  [/\b(cash|banknotes?|bundles of bills)\b/, 'banknote_stack'], [/\b(coins)\b/, 'coin_stack'], [/\b(gold bars?|bullion)\b/, 'gold_bar_stack'],
  [/\b(suitcases?|briefcases?)\b/, 'suitcase_cash'], [/\b(vault)\b/, 'vault_door'], [/\b(piggy banks?)\b/, 'piggy_bank'],
  [/\b(unpaid bills|pile of bills)\b/, 'bill_pile'], [/\b(receipts?)\b/, 'receipt'], [/\b(ledgers?)\b/, 'ledger'], [/\b(credit cards?)\b/, 'credit_card'], [/\b(atm|cash machines?)\b/, 'atm'], [/\b(calculators?)\b/, 'calculator'],
  [/\b(ticker|ticker tape)\b/, 'stock_ticker_board'], [/\b(bull statue|charging bull)\b/, 'bull_statue'],
  [/\b(gavel)\b/, 'gavel_hand'], [/\b(scales of justice)\b/, 'scales_of_justice'], [/\b(law books?)\b/, 'law_book_stack'],
  [/\b(constitution)\b/, 'constitution_scroll'], [/\b(pens?)\b/, 'signature_pen'], [/\b(folders?|dossiers?)\b/, 'red_folder'], [/\b(shredders?|shredded)\b/, 'shredder'], [/\b(handcuffs)\b/, 'handcuffs'],
  [/\b(badges?)\b/, 'police_badge'], [/\b(subpoenas?)\b/, 'subpoena'], [/\b(microphones?)\b/, 'microphone_stand'],
  [/\b(press passes?)\b/, 'press_pass'], [/\b(cameras?)\b/, 'camera_flash'], [/\b(megaphones?)\b/, 'megaphone'], [/\b(banners?)\b/, 'banner_pole'],
  [/\b(campaign buttons?)\b/, 'campaign_button'], [/\b(bumper stickers?)\b/, 'bumper_sticker'], [/\b(podiums?|lecterns?)\b/, 'lectern_with_mics'],
  [/\b(barrels? of oil|oil barrels?)\b/, 'oil_barrel'], [/\b(gas pumps?)\b/, 'gas_pump'], [/\b(wheat|grain sacks?)\b/, 'wheat_sack'], [/\b(loaf of bread|bread)\b/, 'bread_loaf'],
  [/\b(shopping carts?|groceries)\b/, 'shopping_cart'], [/\b(price tags?)\b/, 'price_tag'], [/\b(rockets?)\b/, 'rocket'], [/\b(dynamite)\b/, 'dynamite_stick_cartoon'],
  [/\b(house keys?|car keys?|golden keys?|key to the city)\b/, 'golden_key'], [/\b(trophy)\b/, 'trophy'], [/\b(medals?)\b/, 'medal'], [/\b(torch)\b/, 'torch'], [/\b(money bags?)\b/, 'money_bag'],
  [/\b(passports?)\b/, 'passport'], [/\b(bible)\b/, 'oath_book'], [/\b(id cards?)\b/, 'ID_card'], [/\b(envelopes?)\b/, 'envelope_cash'],
];
// A concrete noun used as an idiom is not the object: "the pen is mightier", "keys to the kingdom", "cash in", "badge of honor".
export const FIGURATIVE = /\b(cash (in|out|flow|cow|crunch|poor)|badge of|banner of|folder of|pens? (stroke|strokes)|with the stroke of a pen|camera shy|on camera|off camera|bread and butter|bread ?winner|banner (year|headline)|rocket (science|scientist)|keys? to (the kingdom|success|victory))\b/i;

export const DOC_WORDS: [RegExp, string][] = [
  [/\b(treaty|accord|agreement|pact)\b/, 'treaty'], [/\b(decree|executive order|order)\b/, 'decree'], [/\b(contract)\b/, 'contract'], [/\b(memo|memorandum)\b/, 'memo'],
  [/\b(receipt)\b/, 'receipt'], [/\b(letter)\b/, 'letter'], [/\b(ledger)\b/, 'ledger_page'], [/\b(filing|lawsuit|complaint|indictment|ruling)\b/, 'court_filing'],
  [/\b(bill|act|law|legislation|statute|amendment|resolution|package|proposal|plan)\b/, 'bill'], [/\b(report|study|analysis|forecast|estimate)\b/, 'report_cover'],
];

export const MEDIA_RULES: {re: RegExp; type: 'tv_news' | 'phone_post' | 'post' | 'thread' | 'front_page' | 'video_call' | 'search' | 'podcast'}[] = [
  {re: /\b(tweets?|tweeted|twitter|facebook|posted online|social media|posted a|post on)\b/, type: 'post'},
  {re: /\b(front page|headlines?|newspapers?|the times|the post|the journal|reported that|editorials?|op-ed)\b/, type: 'front_page'},
  {re: /\b(television|on tv|cable news|aired|broadcast|live on|fox news|cnn|msnbc|anchors?|interview\w*|watched on)\b/, type: 'tv_news'},
  {re: /\b(video call|conference call|phone call|called him|called her|on the phone|hotline|call with)\b/, type: 'video_call'},
  {re: /\b(googled|search\w*|searches)\b/, type: 'search'},
  {re: /\b(podcasts?|radio|talk radio|rush limbaugh)\b/, type: 'podcast'},
  {re: /\b(texted|text messages?|emailed|emails)\b/, type: 'thread'},
];

// Words that make a person, an organisation, or a place when capitalised but are none of them.
export const NOT_PERSON_LAST = /^(park|street|avenue|hall|bank|church|center|centre|house|act|bill|building|club|party|plan|fund|team|group|city|county|state|states|day|night|office|room|press|times|post|journal|club|school|university|college|airport|bridge|garden|square|tower|corporation|company|inc|brothers|stanley|mac|mae|reserve|committee|agency|administration|campaign|miracle|tripwire|pact|caucus|republicans|democrats|senate|congress|court|force|force|american|porch|hotel|institute|network|news|radio|television|bailout|treasury|department)$/i;
// Capitalised pairs that read like a name but are a term, an institution or a nickname, never a person.
export const NOT_PERSON_FULL = /^(jim crow|uncle sam|wall street|main street|big tobacco|big oil|big pharma|tea party|new deal|great depression|great recession|cold war)$/i;
export const NOT_PERSON_FIRST = /^(the|a|an|on|in|at|by|of|for|and|but|then|when|after|before|during|since|until|from|with|as|if|that|this|these|those|new|north|south|east|west|white|wall|grant|federal|public|first|second|third|fourth|fifth|united|capitol|rose|west|oval|house|senate|national|american|general|supreme|main|lehman|goldman|morgan|merrill|bear|citi|wells|fannie|freddie|american|bank|treasury|making|reinvestment|recovery|emergency|troubled|affordable|tax|jim|cold|chapter|part)$/i;

export const FIRST_NAMES = new Set(('barack michelle donald hillary bill george john joe joseph jill mitt ann paul sarah hank henry ben timothy tim christina larry lawrence david steve steven stephen bob robert richard dick nancy harry mitch mike michael jeb marco ted rick rand rudy rudolph bernie elizabeth kamala amy beto pete chris christopher katie charlie gwen matt matthew sean glenn rush frank arlen olympia susan lisa janet jamie jim jack jacob james jeremiah jesse jeff jeffrey jennifer jerry jon jonathan karl karen kathleen kevin kirsten lamar lindsey lindsay louis luis mark martin mary max melissa nathan neil newt nick norman pat patrick peter phil ralph ray rebecca reince roger ron ronald russ ryan sam samuel scott sheila sherrod stan tom thomas tony tucker valerie vernon walter warren wayne wes will william woodrow zach anita antonio arne barney betsy bruce carl carol charles cory dan daniel dennis diane donna ed edward eric erik evan fred gary gene gordon grover harold hugh ivan jane janice jared jay jason jean jill jody joel josh joshua judy julia justin kay kelly ken kent kim laura lee leon leslie linda lloyd lynn marcia margaret maria mel mia nate nicole omar oscar otto pam paula penny ruth sandra sandy sarah shirley stacey tammy ted terry theodore tina todd tracy vicki victor vince wendy ward yvonne').split(/\s+/));
export const FEMALE_FIRST = new Set('michelle hillary jill ann sarah nancy elizabeth kamala amy katie gwen olympia susan lisa janet jennifer kathleen kirsten karen melissa rebecca sheila margaret maria mary linda laura julia judy jean jane janice diane donna carol anita betsy christina penny paula pam nicole ruth sandra shirley stacey tammy tina tracy vicki wendy yvonne valerie lindsey lindsay'.split(' '));

export const TITLE_WORDS = /^(President|Vice President|Senator|Sen\.|Governor|Gov\.|Secretary|Treasury Secretary|Speaker|Rep\.|Representative|Congressman|Congresswoman|Reverend|Justice|Judge|General|Chairman|Chairwoman|Mayor|Chair|Attorney General|Director|Minister|Leader|Majority Leader|Minority Leader|Mrs\.|Ms\.|Mr\.|Dr\.|First Lady)$/;

// Places: lower-48 only, because the only terrain the project ships is the lower-48 map. Centres are rough on purpose.
export const STATES: Record<string, {code: string; at: [number, number]}> = {
  alabama: {code: 'US-AL', at: [-86.8, 32.8]}, arizona: {code: 'US-AZ', at: [-111.7, 34.2]}, arkansas: {code: 'US-AR', at: [-92.4, 34.9]}, california: {code: 'US-CA', at: [-119.7, 37.2]},
  colorado: {code: 'US-CO', at: [-105.5, 39]}, connecticut: {code: 'US-CT', at: [-72.7, 41.6]}, delaware: {code: 'US-DE', at: [-75.5, 39]}, florida: {code: 'US-FL', at: [-81.7, 28.6]},
  georgia: {code: 'US-GA', at: [-83.4, 32.7]}, idaho: {code: 'US-ID', at: [-114.6, 44.4]}, illinois: {code: 'US-IL', at: [-89.2, 40]}, indiana: {code: 'US-IN', at: [-86.3, 39.9]},
  iowa: {code: 'US-IA', at: [-93.5, 42]}, kansas: {code: 'US-KS', at: [-98.4, 38.5]}, kentucky: {code: 'US-KY', at: [-85.3, 37.5]}, louisiana: {code: 'US-LA', at: [-92, 31]},
  maine: {code: 'US-ME', at: [-69.2, 45.3]}, maryland: {code: 'US-MD', at: [-76.8, 39]}, massachusetts: {code: 'US-MA', at: [-71.8, 42.3]}, michigan: {code: 'US-MI', at: [-84.6, 44.3]},
  minnesota: {code: 'US-MN', at: [-94.3, 46]}, mississippi: {code: 'US-MS', at: [-89.7, 32.7]}, missouri: {code: 'US-MO', at: [-92.5, 38.4]}, montana: {code: 'US-MT', at: [-109.6, 47]},
  nebraska: {code: 'US-NE', at: [-99.8, 41.5]}, nevada: {code: 'US-NV', at: [-116.6, 39.3]}, 'new hampshire': {code: 'US-NH', at: [-71.6, 43.7]}, 'new jersey': {code: 'US-NJ', at: [-74.7, 40.1]},
  'new mexico': {code: 'US-NM', at: [-106.1, 34.4]}, 'new york': {code: 'US-NY', at: [-75.5, 42.9]}, 'north carolina': {code: 'US-NC', at: [-79.4, 35.5]}, 'north dakota': {code: 'US-ND', at: [-100.5, 47.4]},
  ohio: {code: 'US-OH', at: [-82.8, 40.3]}, oklahoma: {code: 'US-OK', at: [-97.5, 35.6]}, oregon: {code: 'US-OR', at: [-120.5, 44]}, pennsylvania: {code: 'US-PA', at: [-77.8, 40.9]},
  'rhode island': {code: 'US-RI', at: [-71.5, 41.7]}, 'south carolina': {code: 'US-SC', at: [-80.9, 33.9]}, 'south dakota': {code: 'US-SD', at: [-100.2, 44.4]}, tennessee: {code: 'US-TN', at: [-86.3, 35.8]},
  texas: {code: 'US-TX', at: [-99.3, 31.5]}, utah: {code: 'US-UT', at: [-111.7, 39.3]}, vermont: {code: 'US-VT', at: [-72.7, 44]}, virginia: {code: 'US-VA', at: [-78.8, 37.5]},
  'west virginia': {code: 'US-WV', at: [-80.6, 38.6]}, wisconsin: {code: 'US-WI', at: [-89.8, 44.6]}, wyoming: {code: 'US-WY', at: [-107.5, 43]},
};
export const CITIES: Record<string, [number, number]> = {
  washington: [-77.04, 38.9], 'capitol hill': [-77.01, 38.89], 'the white house': [-77.04, 38.9], chicago: [-87.63, 41.88], 'new york city': [-74, 40.71], 'wall street': [-74.01, 40.71],
  detroit: [-83.05, 42.33], philadelphia: [-75.16, 39.95], boston: [-71.06, 42.36], miami: [-80.19, 25.76], houston: [-95.37, 29.76], dallas: [-96.8, 32.78], atlanta: [-84.39, 33.75],
  cleveland: [-81.69, 41.5], 'los angeles': [-118.24, 34.05], 'san francisco': [-122.42, 37.77], seattle: [-122.33, 47.61], denver: [-104.99, 39.74], 'des moines': [-93.62, 41.59],
  'st. louis': [-90.2, 38.63], 'las vegas': [-115.14, 36.17], phoenix: [-112.07, 33.45], pittsburgh: [-80, 40.44], baltimore: [-76.61, 39.29],
};

// When no place is named, the people named decide: who they are points to where they work.
export const ROLE_SET: Record<string, string[]> = {
  'pack:senator': ['senate_floor', 'hearing_room'], 'pack:congressman': ['legislature_chamber'], 'pack:congresswoman': ['legislature_chamber'], 'pack:cabinet_minister': ['cabinet_room'],
  'pack:central_banker': ['central_bank_hall'], 'pack:banker': ['bank_lobby'], 'pack:trader_with_phones': ['trading_floor'], 'pack:investor': ['trading_floor', 'boardroom'], 'pack:ceo': ['boardroom'],
  'pack:hedge_fund_manager': ['trading_floor'], 'pack:regulator': ['hearing_room'], 'pack:lobbyist': ['legislature_chamber'], 'pack:judge': ['courtroom'], 'pack:prosecutor': ['courtroom'],
  'pack:defence_lawyer': ['courtroom'], 'pack:supreme_court_justice': ['supreme_bench'], 'pack:field_reporter': ['press_briefing_room', 'newsroom'], 'pack:anchor': ['newsroom'],
  'pack:columnist': ['newsroom'], 'pack:press_secretary': ['press_briefing_room'], 'pack:pollster_clipboard': ['campaign_hq'], 'pack:aide_with_folder': ['campaign_hq', 'cabinet_room'],
  'pack:governor': ['debate_stage', 'rally_stadium'], 'pack:mayor': ['village_square'], 'pack:vice_president': ['debate_stage'], 'pack:head_of_state_modern': ['oval_office'],
  'pack:voter_old': ['polling_place', 'living_room_tv'], 'pack:voter_young': ['polling_place'], 'pack:worker_blue_collar': ['factory_floor'], 'pack:unemployed': ['main_street_small_town'],
  'pack:tenant': ['suburb_street', 'kitchen_table'], 'pack:landlord': ['suburb_street'], 'pack:retiree': ['kitchen_table'], 'pack:teacher': ['classroom'], 'pack:student': ['classroom'],
  'pack:nurse': ['hospital_ward'], 'pack:doctor': ['hospital_ward'], 'pack:farmer': ['farm_field'], 'pack:protester': ['protest_square'], 'pack:activist': ['protest_square', 'rally_stadium'],
  'pack:union_leader': ['factory_floor'], 'pack:veteran': ['military_base'], 'pack:soldier_modern': ['military_base'], 'pack:general_modern': ['war_room'], 'pack:police_officer': ['courthouse_steps'],
  'pack:diplomat': ['embassy_gate'], 'pack:pope_or_bishop': ['village_square'],
};
