# Builds projects/obama_firestorm/beats.json from the hand-written chapter files (ch0.py to ch8.py) in this folder.
# Run from paige_studio/:  python projects/obama_firestorm/scratch/build_beats.py   then  npm run beats -- obama_firestorm
import importlib, json, os, sys

here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)

SRC = 'script.md, role stand-in, name tag only'


def who(name, base, office=None, age=None):
    d = {'name': name, 'base': base, 'source': SRC, 'tag': 'first'}
    if office:
        d['office'] = office
    if age:
        d['age'] = age
    return d


STANDINS = {
    'geithner': who('Timothy Geithner', 'cabinet_minister', 'Treasury Secretary'),
    'pelosi': who('Nancy Pelosi', 'congresswoman', 'Speaker of the House'),
    'liddy': who('Edward Liddy', 'ceo', 'AIG', 60),
    'grassley': who('Chuck Grassley', 'senator', 'Senator, Republican', 75),
    'baucus': who('Max Baucus', 'senator', 'Senator, Democrat', 60),
    'beaton': who('Robin Beaton', 'nurse', 'nurse, 59', 60),
    'barton': who('Joe Barton', 'congressman', 'Representative, Republican', 60),
    'waxman': who('Henry Waxman', 'congressman', 'Energy and Commerce chairman', 60),
    'sweet': who('Lynn Sweet', 'field_reporter', 'reporter'),
    'gates': who('Henry Louis Gates Jr.', 'teacher', 'Harvard professor', 60),
    'crowley': who('Sgt. James Crowley', 'police_officer', 'Cambridge police'),
    'biden': who('Joe Biden', 'vice_president', 'Vice President', 60),
    'palin': who('Sarah Palin', 'governor'),
    'frank': who('Barney Frank', 'congressman', 'Representative', 60),
    'wilson': who('Joe Wilson', 'congressman', 'Republican, South Carolina', 60),
    'snowe': who('Olympia Snowe', 'senator', 'Republican, Maine', 60),
    'cao': who('Joseph Cao', 'congressman', 'Republican'),
    'lieberman': who('Joe Lieberman', 'senator', 'independent', 60),
    'reid': who('Harry Reid', 'senator', 'Senate majority leader', 75),
    'nelson': who('Ben Nelson', 'senator', 'Nebraska', 60),
    'sanders': who('Bernie Sanders', 'senator', 'independent', 75),
    'brown': who('Scott Brown', 'senator', 'Republican', 45),
    'coakley': who('Martha Coakley', 'prosecutor', 'Democrat'),
    'stephanopoulos': who('George Stephanopoulos', 'anchor', 'ABC'),
}

SETS = {
    'oval': {'kind': 'oval_office', 'light': 'day'},
    'oval_eve': {'kind': 'oval_office', 'light': 'evening'},
    'treasury': {'kind': 'boardroom', 'light': 'day'},
    'aig': {'kind': 'financial_district', 'time': 'day', 'weather': 'overcast'},
    'fed': {'kind': 'central_bank_hall', 'light': 'day'},
    'hearing': {'kind': 'hearing_room', 'light': 'day'},
    'hearing_eve': {'kind': 'hearing_room', 'light': 'evening'},
    'house': {'kind': 'legislature_chamber', 'light': 'day'},
    'house_night': {'kind': 'legislature_chamber', 'light': 'evening'},
    'senate': {'kind': 'senate_floor', 'light': 'day'},
    'senate_dawn': {'kind': 'senate_floor', 'light': 'dawn'},
    'capitol': {'kind': 'capitol_dome', 'time': 'day', 'weather': 'clear'},
    'capitol_dusk': {'kind': 'capitol_dome', 'time': 'dusk', 'weather': 'clear'},
    'capitol_snow': {'kind': 'capitol_dome', 'time': 'dawn', 'weather': 'snow'},
    'whitehouse': {'kind': 'executive_mansion', 'time': 'day', 'weather': 'clear'},
    'whitehouse_golden': {'kind': 'executive_mansion', 'time': 'golden', 'weather': 'clear'},
    'east_room': {'kind': 'speech_hall', 'light': 'day'},
    'briefing': {'kind': 'press_briefing_room', 'light': 'day'},
    'briefing_eve': {'kind': 'press_briefing_room', 'light': 'evening'},
    'cabinet': {'kind': 'cabinet_room', 'light': 'day'},
    'cabinet_eve': {'kind': 'cabinet_room', 'light': 'evening'},
    'townhall': {'kind': 'school_gym', 'light': 'evening'},
    'senior': {'kind': 'reception_room', 'light': 'day'},
    'march': {'kind': 'protest_square', 'time': 'day', 'weather': 'clear'},
    'hospital': {'kind': 'hospital_ward', 'light': 'day'},
    'kitchen': {'kind': 'kitchen_table', 'light': 'evening'},
    'living': {'kind': 'living_room_tv', 'light': 'evening'},
    'main_street': {'kind': 'main_street_small_town', 'time': 'day', 'weather': 'overcast'},
    'factory': {'kind': 'rust_belt_factory', 'time': 'day', 'weather': 'overcast', 'state': 'closed'},
    'suburb': {'kind': 'suburb_street', 'time': 'day', 'weather': 'clear'},
    'tv_studio': {'kind': 'tv_studio', 'light': 'day'},
    'newsroom': {'kind': 'newsroom', 'light': 'day'},
    'hq': {'kind': 'campaign_hq', 'light': 'evening'},
    'polling': {'kind': 'polling_place', 'light': 'day'},
    'farm': {'kind': 'farm_field', 'time': 'day', 'weather': 'clear', 'state': 'green'},
    'bank': {'kind': 'bank_lobby', 'light': 'day'},
    'diner': {'kind': 'diner', 'light': 'day'},
}

shots = []
for n in range(9):
    try:
        m = importlib.import_module(f'ch{n}')
    except ModuleNotFoundError:
        break
    shots += m.SHOTS
    last = n
# a board that continues over a cut is drawn complete (no type-on again): same piece twice running
for prev, row in zip(shots, shots[1:]):
    if row.get('template') == 'explain' and prev.get('template') == 'explain' and row.get('kind') == prev.get('kind') and row.get('kind') in ('route', 'gears', 'rollcall', 'race', 'beam'):
        row['settled'] = True
sheet = {'audio': 'audio/voice.tight.wav', 'words': 'audio/voice.tight.words.json', 'levels': 'audio/voice.tight.levels.json',
         'terrains': {'us': {'file': 'assets/maps/us.jpg', 'bounds': [-128, 22, -64, 52]}},
         'reveal': 'early', 'sets': SETS, 'standins': STANDINS, 'shots': shots}
UNTIL = {0: 'kept growing', 1: 'from Obama to Trump', 2: "reaching his desk", 3: 'it supposedly described', 4: 'a local town hall', 5: 'prove much harder', 6: 'opposed the health care effort', 7: 'within his own party'}
if last < 8:
    sheet['until'] = UNTIL[last]
json.dump(sheet, open(os.path.join(here, '..', 'beats.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(f'{len(shots)} shots, chapters 0 to {last}')
