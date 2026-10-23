"""Per-scene content for Ep 04 that the spec line can't carry: charts, cards, maps, documents.

Keyed by the spec's first-line key ('012', '548@2269.7'). Values are merged into the built scene: 'screen'
(host) or 'layers' (full) replace the storyboard card. Any string '@word' in an `at` is replaced by the
time that word is spoken in the scene (0.15 s early), so things land on the narration.
Every number shown is from the script and carries its source (sources.md).
"""

PLACES = {
    'Weehawken': [-74.02, 40.77], 'Manhattan': [-74.0, 40.71], 'Nevis': [-62.59, 17.15], 'St Croix': [-64.75, 17.73],
    'Springfield': [-72.59, 42.10], 'Northampton': [-72.64, 42.32], 'Petersham': [-72.19, 42.49], 'Vermont': [-72.7, 44.0],
    'Philadelphia': [-75.16, 39.95], 'New York': [-74.0, 40.71], 'Potomac': [-77.04, 38.89], 'Mount Vernon': [-77.09, 38.71],
    'Boston': [-71.06, 42.36], 'Charleston': [-79.93, 32.78], 'Baltimore': [-76.61, 39.29], 'Norfolk': [-76.29, 36.85],
    'Savannah': [-81.09, 32.08], 'New Orleans': [-90.07, 29.95], 'Washington City': [-77.04, 38.90], 'Pittsburgh': [-80.0, 40.44],
    'Bower Hill': [-80.10, 40.36], "Braddock's Field": [-79.87, 40.40], 'Carlisle': [-77.19, 40.20], 'Fort Cumberland': [-78.76, 39.65],
    'Massachusetts': [-71.8, 42.3], 'Pennsylvania': [-77.6, 40.9], 'Virginia': [-78.6, 37.5], 'Maryland': [-76.8, 39.0],
    'New Jersey': [-74.5, 40.1], 'Delaware': [-75.5, 39.0], 'South Carolina': [-80.9, 33.9], 'New England': [-71.5, 43.5],
    'Western Pennsylvania': [-80.0, 40.2], 'Europe': [2.35, 48.86], 'Hills': [-79.4, 39.9],
}

R1 = 'Hamilton, Report on Public Credit (1790)'
GRUBB = 'Grubb, NBER w13770 (2008), p. 4'
FFC = 'First Federal Congress Project (GWU)'
BANKACT = 'Bank Act, 25 Feb 1791 (1 Stat. 191)'
GAL = 'Gallatin, report on the Bank, 23 Jan 1811'
NYFED = 'NY Fed, Crisis Chronicles (2014)'


def counter(to, title, source, prefix='$', suffix='', dec=0, frm=0, at=None):
    l = {'layer': 'chart', 'chart': 'counter', 'title': title, 'from': frm, 'to': to, 'prefix': prefix, 'suffix': suffix,
         'decimals': dec, 'dur': 2.2, 'source': source}
    if at is not None:
        l['at'] = at
    return l


def bars(data, title, source, at=None):
    l = {'layer': 'chart', 'chart': 'bars', 'title': title, 'data': [{'label': a, 'value': v} for a, v in data], 'source': source}
    if at is not None:
        l['at'] = at
    return l


def line(data, title, source):
    return {'layer': 'chart', 'chart': 'line', 'title': title, 'data': [{'label': a, 'value': v} for a, v in data], 'source': source}


def card(text, sub=None, at=None, size=None):
    l = {'layer': 'card', 'text': text}
    if sub:
        l['sub'] = sub
    if at is not None:
        l['at'] = at
    if size:
        l['size'] = size
    return l


def mp(center, width, pins=(), routes=(), labels=(), to=None, at=None):
    l = {'layer': 'map', 'view': {'from': {'center': center, 'width': width}}}
    if to:
        l['view']['to'] = {'center': to[0], 'width': to[1]}
    if pins:
        l['pins'] = [{'place': p, 'label': lab, 'at': t} for p, lab, t in pins]
    if routes:
        l['routes'] = [dict({'from': a, 'to': b, 'at': t}, **({'ship': True} if ship else {})) for a, b, t, ship in routes]
    if labels:
        l['labels'] = [{'place': p, 'text': txt, 'at': t} for p, txt, t in labels]
    if at is not None:
        l['at'] = at
    return l


EAST = ('Philadelphia', 14)
NEW_ENGLAND = ([-72.2, 43.0], 7)
WPA = ('Western Pennsylvania', 4)

# The 1812 Eddy map of the country round New York (assets/maps/map_hudson_1800s.jpg): places as fractions of the image,
# read off the map by eye ("Monument of Gen Hamilton" marks the Weehawken ledge).
HUD = 'assets/maps/map_hudson_1800s.jpg'
HUD_UV = {'Weehawken': [0.504, 0.429], 'Manhattan': [0.514, 0.472], 'New York': [0.512, 0.498]}


def real_map(image, view_from, view_to, pins=(), arrows=(), cast=None):
    bg = {'image': image, 'view': {'from': view_from, 'to': view_to}, 'paper': False}  # a map is the content: no grain over it
    if pins:
        bg['pins'] = [{'uv': uv, 'label': lab, 'at': t} for uv, lab, t in pins]
    if arrows:
        bg['arrows'] = [{'from': {'uv': a}, 'to': {'uv': b}, 'at': t, 'dur': d} for a, b, t, d in arrows]
    return {'layout': 'stage', 'template': 'stage-real-map', 'background': bg, 'outline': '#ffffff', 'ground': 1000,
            'characters': cast or [], 'camera': {'parallax': 1}}


D = {
    # ---- cold open
    '002': {'replace': real_map(HUD, [0.5, 0.47, 0.32], [0.51, 0.452, 0.14], pins=[(HUD_UV['Manhattan'], 'Manhattan', '@Manhattan'), (HUD_UV['Weehawken'], 'Weehawken', '@Weehawken')], arrows=[(HUD_UV['Manhattan'], HUD_UV['Weehawken'], '@narrow', 1.6)])},
    '012': {'screen': [counter(79, 'What the country owed, 1789', R1, suffix=' million', at=0.2)]},
    '014': {'screen_extra': [card('A dollar defined in silver', at='@dollar'), card('A stock market', 'started under a tree', at='@stock')]},
    # ---- ch 1
    '022': {'screen': [counter(200, 'Continentals issued, 1775 to 1779', GRUBB, suffix=' million', at='@two')]},
    '023': {'screen': [counter(200000000, 'What Congress believed it issued', GRUBB), counter(199990000, 'What it actually issued', GRUBB, frm=200000000, at='@slip')]},
    '033': {'screen': [card('40 to 1', 'after November 1779', size=150)]},
    '036': {'screen': [bars([('New bills', 199.99), ('Replacements', 41.51)], 'Continentals printed, $ million', GRUBB)]},
    '044': {'screen_extra': [card('40 paper dollars', '= 1 silver dollar', at='@Forty')]},
    '046': {'screen': [counter(2.5, 'Paper worth, per dollar', 'JCC v.16 (1780), via Grubb', prefix='', suffix=' cents', dec=1)]},
    '048': {'screen': [mp('Pennsylvania', 9, pins=[('Pennsylvania', '75 to 1', '@Pennsylvania')])]},
    '057': {'screen': [mp(*EAST, labels=[('Pennsylvania', '13 states', 0.5)])]},
    '060': {'screen': [mp(*NEW_ENGLAND, pins=[('Massachusetts', 'Massachusetts', '@Massachusetts')])]},
    '064': {'screen': [mp(*NEW_ENGLAND, pins=[('Northampton', 'Northampton', 0.3), ('Springfield', 'Springfield', '@Springfield')])]},
    '066': {'layers': [mp('Springfield', 3, pins=[('Springfield', 'Federal arsenal', 0.5)], routes=[('Petersham', 'Springfield', 1.2, False)])]},
    '068': {'screen': [mp(*NEW_ENGLAND, pins=[('Petersham', 'Petersham', 0.3), ('Vermont', 'Vermont', '@Vermont')], routes=[('Petersham', 'Vermont', '@Vermont', False)])]},
    '070': {'screen': [counter(200, 'Rebels captured and tried', 'Mass Moments; NCC', prefix='', suffix='', at=0.3), card('5 sentenced to hang', 'all pardoned', at='@five')]},
    '086': {'screen': [card('40 paper dollars', '= 1 silver dollar', size=110)]},
    '091': {'screen': [mp('Nevis', 6, pins=[('Nevis', 'Nevis', '@Nevis')])]},
    '092': {'screen': [mp([-63.7, 17.4], 6, pins=[('Nevis', 'Nevis', 0), ('St Croix', 'St Croix', 0.4)], routes=[('Nevis', 'St Croix', 0.5, True)])]},
    # ---- ch 2
    '101': {'screen': [bars([('Foreign debt', 11.71)], 'Federal debt, $ million (1790)', R1)]},
    '102': {'screen': [bars([('Foreign', 11.71), ('Domestic', 42.41)], 'Federal debt, $ million (1790)', R1)]},
    '103': {'screen': [counter(54124464.56, 'Total federal debt, 1790 dollars', R1, dec=2)]},
    '104': {'screen': [bars([('Domestic debt', 42.41), ('of it unpaid interest', 13)], 'Inside the domestic debt, $ million', R1)]},
    '106': {'screen': [bars([('Missed interest', 13), ('All foreign debt', 11.71)], 'Missed interest vs foreign debt, $ million', R1)]},
    '107': {'screen': [mp(*EAST, labels=[('Pennsylvania', 'State war debts', 0.3)]), counter(25, 'State war debts, estimate', R1, suffix=' million', at='@twenty')]},
    '110': {'screen': [counter(54.1, 'Owed by the Union', R1, suffix=' million', dec=1), counter(79, 'Union + states, 1790 dollars', R1, suffix=' million', frm=54.1, at='@Twenty')]},
    '124': {'screen': [card('Funded', 'a tax set aside, interest paid, paid down')]},
    '127': {'screen': [card('A fraction', 'of its face value')]},
    '128': {'screen': [card('Old certificate', 'no date, no tax behind it'), card('New bond', 'fixed rate, fixed dates, a tax behind it', at='@swap')]},
    '129': {'screen': [card('Tax set aside'), card('Interest paid on time', at='@every'), card('The bond pays', at='@pay')]},
    '131': {'screen': [card('It can be sold'), card('Used like cash', at='@cash'), card('Borrowed against', 'and held by banks', at='@Merchants')]},
    '144': {'screen': [card('Split the payment'), card('Price paid / the rest', 'current holder / original holder', at='@Give'), card('"Discrimination"', 'Madison', at='@discrimination')]},
    '153': {'screen': [bars([('For', 13), ('Against', 36)], "House vote on Madison's plan, 22 Feb 1790", FFC)]},
    '157': {'screen': [mp(*EAST, labels=[('Pennsylvania', 'States', 0.3)]), card('Assumption', 'the Union takes over the states\' debts', at='@assumption')]},
    '160': {'screen': [mp([-76, 37.5], 24, pins=[('Boston', '', 0.3), ('New York', '', 0.6), ('Philadelphia', '', 0.9), ('Charleston', '', 1.2)])]},
    '163': {'screen': [bars([('Delaware', 0.05), ('South Carolina', 5)], 'State war debts, $ million (about)', 'NY Fed, Liberty Street (2014)')]},
    '168': {'screen': [card('Test vote, April 1790', 'opponents ahead, narrowly')]},
    '171': {'screen': [card('No assumption'), card('No single debt', at='@single'), card('No single bond', at='@bond'), card('No trick', at='@trick')]},
    '181': {'screen': [mp(*NEW_ENGLAND, labels=[('New England', 'New England', 0.4)])]},
    # ---- ch 3
    '204': {'screen': [mp(*EAST, pins=[('New York', 'New York', 0.3), ('Philadelphia', 'Philadelphia', 0.8), ('Potomac', 'Potomac', 1.3)])]},
    '206': {'screen': [mp('Potomac', 4, pins=[('Potomac', 'Potomac', 0.3)], labels=[('Virginia', 'Virginia', '@Virginia'), ('Maryland', 'Maryland', '@Maryland')])]},
    '208': {'screen': [mp(*EAST, labels=[('New England', 'Northern members', 0.4)])]},
    '209': {'screen': [mp(*EAST, pins=[('New York', 'New York', 0), ('Potomac', 'Potomac', 0.8)], routes=[('New York', 'Potomac', 0.4, False)])]},
    '213': {'screen': [mp('Pennsylvania', 6, labels=[('Pennsylvania', 'Pennsylvania', 0.3)])]},
    '214': {'screen_extra': [mp(*EAST, pins=[('New York', 'New York', 0), ('Philadelphia', 'For ten years', '@ten')], routes=[('New York', 'Philadelphia', '@Philadelphia', False)], at='@Philadelphia')]},
    '215': {'screen': [bars([('For', 32), ('Against', 29)], 'Residence Act, House, 9 July 1790', 'Papers of Alexander Hamilton, editors\' note')]},
    '216': {'screen': [bars([('For', 34), ('Against', 28)], 'Assumption, House, 26 July 1790', 'Papers of Alexander Hamilton, editors\' note')]},
    '218': {'screen': [card('$90 of old debt in'), card('$60 out', 'as new 6% bonds', at='@sixty')]},
    '220': {'screen': [card('$30 out', 'bonds that pay nothing for about ten years')]},
    '221': {'screen': [card('Unpaid interest', 'out as 3% bonds'), card('State debts', 'through the same machine', at='@State')]},
    '226': {'screen': [card('3 votes', at=0), card('6 votes', at='@Six')]},
    '229': {'screen_extra': [card('36 to 13', 'he lost in February', at='@February')]},
    '244': {'screen': [counter(79, 'Old debt, state and federal', R1, suffix=' million'), card('One federal bond', 'with tax money behind it', at='@one')]},
    '246': {'screen': [card('Pays interest every year'), card('People want it', at='@want'), card('Close to money', at='@close')]},
    '256': {'screen_extra': [card('Bank of the United States', 'America\'s version', at='@Hamilton')]},
    # ---- ch 4
    '263': {'screen': [counter(10000000, 'Bank of the United States, capital', 'Federal Reserve History')]},
    '265': {'screen': [bars([('Government', 2), ('Public', 8)], 'Who buys the $10 million, $ million', 'Federal Reserve History')]},
    '267': {'screen': [card('25,000 shares', 'at $400 each'), card('Charter: 20 years', '1791 to 1811', at='@charter')]},
    '269': {'screen': [card('One $400 share'), card('1/4 gold or silver', at='@quarter'), card('3/4 government bonds', at='@other')]},
    '272': {'screen': [card('The new bonds', 'are the bank\'s capital')]},
    '276': {'screen': [card('Holds the bonds'), card('Earns their interest', at='@earns'), card('Lends its own notes', at='@lends')]},
    '279': {'screen': [card('$10 million', 'bigger than every other bank combined'), card('Largest corporation', 'of any kind in the country', at='@largest')]},
    '283': {'screen': [bars([('For', 39), ('Against', 20)], 'Bank bill, House, 8 Feb 1791', 'NPS; Wikipedia, Bank Bill of 1791')]},
    '299': {'screen': [card('"Necessary"', 'Jefferson: absolutely needed')]},
    '300': {'screen': [card('"Necessary"', 'Hamilton: needful, useful, conducive to')]},
    '302': {'screen': [card('Tax · borrow · trade'), card('A bank helps all three', at='@bank')]},
    '305': {'screen': [card('Read narrowly', 'the federal government stays small')]},
    '307': {'screen': [card('Read broadly', 'it can grow into almost anything', size=130)]},
    '314': {'screen': [card('The bank holds', 'his bonds and his silver'), card('Prints its own notes', 'and lends them out', at='@prints')]},
    '317': {'screen': [card('Government → bank', 'interest'), card('Bank → merchant', 'loans', at='@lends'), card('Merchant → government', 'taxes, in bank notes', at='@taxes'), card('All on the old war debt', at='@loop')]},
    '332': {'screen': [card('The Treasury can inspect', 'statements as often as weekly')]},
    '334': {'screen': [card('Pull deposits any time'), card('No buying', 'the government\'s bonds', at='@forbidden')]},
    # ---- ch 5
    '345': {'screen': [mp(*EAST, pins=[('Philadelphia', 'Philadelphia', '@Philadelphia'), ('New York', 'New York', '@York'), ('Boston', 'Boston', '@Boston')])]},
    '346': {'screen': [bars([('Government', 5000), ('Public', 20000)], 'The 25,000 shares', 'Jefferson to Madison, 6 July 1791')]},
    '349': {'screen': [counter(25, 'Down payment, gold or silver', 'NY Fed (2014)'), card('Scrip', 'a right to the share', at='@scrip')]},
    '350': {'screen': [bars([('Down payment', 25), ('Share price', 400)], 'Scrip, $ (1791)', 'NY Fed (2014)')]},
    '361': {'screen': [card('August 1791', 'the scrip price crashes')]},
    '374': {'screen': [counter(80000, '"to one man alone"', 'Fleming, American Heritage (2009)')]},
    '375': {'screen': [line([('Dec 1791', 110), ('mid Jan 1792', 125)], '6% bonds, price', NYFED)]},
    '377': {'screen': [card('The Million Bank', '$1.8 million of paper capital')]},
    '378': {'screen': [counter(28, 'Notes co-signed by Walter Livingston', 'Fleming (2009); Gordon (1999)', prefix=''), counter(203000, 'Worth more than', 'Fleming (2009); Gordon (1999)', at='@worth')]},
    '381': {'screen': [line([('Dec 1791', 110), ('Jan 1792', 125), ('Feb 1792', 125)], '6% bonds, price', NYFED)]},
    '385': {'screen': [line([('Jan 1792', 125), ('Mar 1792', 110)], '6% bonds start falling', NYFED)]},
    '388': {'screen': [card('1% a day', 'the price of cash in New York', size=130)]},
    '389': {'screen': [line([('mid Jan 1792', 125), ('late Mar 1792', 95)], '6% bonds, price', NYFED)]},
    '405': {'screen': [counter(5, "Losses, Jefferson's estimate", 'Fleming (2009); Gordon (1999)', suffix=' million')]},
    '409': {'screen': [card('The Buttonwood Agreement', '17 May 1792'), card('"at a less rate than', 'one quarter per cent Commission"', at='@less')]},
    '414': {'screen_extra': [card('Gold = 15 × silver', 'and a Mint in Philadelphia', at='@sets')]},
    '415': {'screen': [card('A national debt', 'with taxes behind it'), card('A national bank', at='@bank'), card('A defined dollar', at='@dollar'), card('A stock market', at='@stock')]},
    # ---- ch 6
    '427': {'screen': [card('No default', 'the bank stayed open')]},
    '434': {'screen': [card('State debts in', 'interest has to be paid')]},
    '438': {'screen': [mp(*WPA, labels=[('Western Pennsylvania', 'Western Pennsylvania', 0.4)], pins=[('Pittsburgh', 'Pittsburgh', 1.0)])]},
    '445': {'screen': [mp(*WPA, pins=[('Bower Hill', 'Bower Hill', '@Bower')])]},
    '447': {'screen': [counter(500, 'Came back the next day', 'World History Encyclopedia', prefix='more than ')]},
    '450': {'screen': [mp(*WPA, pins=[("Braddock's Field", "Braddock's Field", '@Braddock')]), counter(7000, 'Gathered at Braddock\'s Field', 'Mount Vernon timeline', prefix='about ', at='@seven')]},
    '451': {'screen': [card('A flag of six stripes', '5 Pennsylvania counties + 1 in Virginia')]},
    '454': {'screen': [mp(*EAST, pins=[('Pennsylvania', '', 0.3), ('New Jersey', '', 0.6), ('Maryland', '', 0.9), ('Virginia', '', 1.2)], routes=[('New Jersey', 'Carlisle', 1.5, False), ('Virginia', 'Fort Cumberland', 1.8, False)]), counter(12950, 'Militiamen called up', 'National Guard history', prefix='', at='@twelve')]},
    '455': {'screen': [mp('Pennsylvania', 6, pins=[('Philadelphia', 'Philadelphia', 0.2), ('Carlisle', 'Carlisle', '@Carlisle')], routes=[('Philadelphia', 'Carlisle', 1.0, False)])]},
    '460': {'screen': [mp(*WPA, routes=[('Pittsburgh', 'Hills', 0.3, False), ("Braddock's Field", 'Hills', 0.6, False)]), counter(2000, 'Rebels scatter', 'World History Encyclopedia', prefix='more than ', at='@two')]},
    '462': {'screen': [counter(150, 'Pulled from their beds', 'Mount Vernon timeline', prefix='about ')]},
    '465': {'screen': [mp('Pennsylvania', 6, pins=[('Pittsburgh', '', 0), ('Philadelphia', 'Philadelphia', '@Philadelphia')], routes=[('Pittsburgh', 'Philadelphia', 0.4, False)])]},
    '466': {'screen': [counter(10, 'Tried', 'Encyclopedia of Greater Philadelphia', prefix=''), counter(2, 'Convicted', 'Encyclopedia of Greater Philadelphia', prefix='', frm=10, at='@Two')]},
    '470': {'screen': [card('Whiskey tax repealed', '1802')]},
    '478': {'screen': [card('First dividend', 'July 1792')]},
    '479': {'screen': [mp(*EAST, pins=[('Philadelphia', 'Head office', 0), ('Boston', 'Boston', '@Boston'), ('New York', 'New York', '@York'), ('Charleston', 'Charleston', '@Charleston'), ('Baltimore', 'Baltimore', '@Baltimore')], to=([-76, 37.5], 24))]},
    '482': {'screen': [mp([-82, 34], 30, pins=[('Norfolk', 'Norfolk 1800', '@Norfolk'), ('Savannah', 'Savannah 1802', '@Savannah'), ('Washington City', 'Washington 1802', '@Washington'), ('New Orleans', 'New Orleans 1805', '@Orleans')])]},
    '485': {'screen': [card('About 8% a year', 'to shareholders')]},
    '486': {'screen': [mp([-77.5, 36.4], 20, pins=[('Philadelphia', 'Philadelphia', 0.2), ('Charleston', 'Charleston', '@Charleston')], routes=[('Philadelphia', 'Charleston', 0.8, False)])]},
    '488': {'screen': [card('Government money', 'kept and moved through the bank')]},
    '489': {'screen': [mp(*EAST, pins=[('Boston', 'A tax paid', '@Boston'), ('Philadelphia', 'A bond paid', '@Philadelphia')], routes=[('Boston', 'Philadelphia', '@Philadelphia', False)])]},
    # ---- ch 7
    '537': {'replace': real_map(HUD, [0.507, 0.44, 0.1], [0.51, 0.46, 0.14], pins=[(HUD_UV['Weehawken'], 'Weehawken', 0), (HUD_UV['Manhattan'], 'Manhattan', 0.8)], arrows=[(HUD_UV['Weehawken'], HUD_UV['Manhattan'], 0.6, 2.4)])},
    '550': {'screen': [card('1791 → 4 March 1811', 'twenty years, unless renewed')]},
    '552': {'screen_extra': [card('Recommended renewal', 'March 1809 and February 1811', at='@recommended')]},
    '555': {'screen': [bars([('Gold and silver', 5.0), ('Owed on demand', 13.7)], 'The bank, Jan 1811, $ million', GAL)]},
    '557': {'screen': [bars([('All assets', 23.7), ('Loans', 14.6)], 'The bank, Jan 1811, $ million', GAL)]},
    '563': {'screen_extra': [card('The New York branch', 'large loans, customs revenue', at='@New')]},
    '568': {'screen': [card('RECORD', 'foreign investors did own most of it', size=130)]},
    '570': {'screen': [card('1798: 13,000 of 25,000 shares', 'an estimate'), card('1811: near three-quarters', at='@eighteen')]},
    '574': {'screen': [mp([-40, 45], 90, pins=[('Europe', 'Owner', 0.2), ('Philadelphia', 'The vote', 1.4)], routes=[('Europe', 'Philadelphia', 0.6, True)])]},
    '575': {'screen': [card('Almost no say'), card('Treasury can inspect', 'and move the money', at='@Treasury')]},
    '582': {'screen': [bars([('To postpone', 65), ('Against', 64)], 'House, 24 Jan 1811', 'Papers of James Madison, editors\' note'), card('One vote', at='@One', size=150)]},
    '584': {'screen_extra': [card('Samuel Carswell to Madison', '28 Jan 1811', at='@Carswell')]},
    '587': {'screen': [bars([('For', 17), ('Against', 17)], 'Senate, 20 Feb 1811', 'U.S. Senate, tie votes')]},
    '590': {'screen': [card('"rather uncommon"', 'Boston Repertory, 1 March 1811'), card('"gave it the final blow"', at='@final')]},
    '592': {'screen': [counter(5, 'Gold and silver in the vaults', GAL, prefix='about $', suffix=' million'), card('Congress let it die', at='@Congress')]},
    '596': {'screen': [card('1791 – 1811', 'one vote in each house of Congress')]},
}

# kinetic emphasis
EMPH = {'017': ['money'], '041': ['bread'], '050': ['Continental'], '082': ['printer'], '121': ['blessing'], '125': ['Funded'],
        '136': ['money'], '141': ['speculators'], '162': ['together'], '169': ['fails'], '249': ['money'], '277': ['money'],
        '329': ['printer'], '360': ['scripomania'], '382': ["can't"], '395': ['freely'], '420': ['money'], '457': ['troops'],
        '502': ['money'], '528': ['shots'], '534': ['death'], '544': ['fired'], '548@2269.7': ['seven'], '567': ['Foreign'],
        '599': ['money'], '604': ['printer'], '007': ['second'], '009': ['mortal'], '373': ['widows'], '015': []}


# ---- real period maps (owner, 23 Oct: "show the real map and do the animation on it") ----
# Abraham Bradley Jr., Map of the United States, 1796 (assets/maps/map_us_1790s.jpg, 4000 x 3739 px).
# Pixel = A @ [lon, lat, 1], fitted by least squares to 8 towns read off the map by eye; error 10 to 30 px.
US = 'assets/maps/map_us_1790s.jpg'
US_SIZE = (4000, 3739)
US_FIT = [[144.445, -0.079], [11.155, -195.703], [13215.386, 9307.931]]
US_PX = {'New York': (2986, 1355), 'Boston': (3431, 1027), 'Philadelphia': (2784, 1491), 'Baltimore': (2569, 1636),
         'Charleston': (2066, 2899), 'Savannah': (1834, 3046), 'Norfolk': (2616, 2079), 'Pittsburgh': (2124, 1395)}
# drawn-map scenes that stay drawn: off this map (Caribbean, the Atlantic), or a counter follows the map in the same box
KEEP_DRAWN = {'091', '092', '574', '107', '157', '450', '454', '460'}


def us_uv(place):
    if isinstance(place, str) and place in US_PX:
        x, y = US_PX[place]
    else:
        lon, lat = place if isinstance(place, (list, tuple)) else PLACES[place]
        x = US_FIT[0][0] * lon + US_FIT[1][0] * lat + US_FIT[2][0]
        y = US_FIT[0][1] * lon + US_FIT[1][1] * lat + US_FIT[2][1]
    return [round(x / US_SIZE[0], 4), round(y / US_SIZE[1], 4)]


def on_real_map(layer, host=True):
    """A drawn map layer -> a stage scene on the 1796 map: same view, pins and routes, the host beside it."""
    v = layer['view']
    def view(vv):
        u = us_uv(vv['center'])
        return [u[0], u[1], round(min(1, vv['width'] * US_FIT[0][0] / US_SIZE[0]), 3)]
    frm = view(v['from'])
    to = view(v['to']) if 'to' in v else [frm[0], frm[1], round(frm[2] * 0.88, 3)]
    pins = [(us_uv(p['place']), p.get('label') or None, p.get('at', 0)) for p in layer.get('pins', [])]
    pins += [(us_uv(l['place']), l.get('text'), l.get('at', 0)) for l in layer.get('labels', [])]
    arrows = [(us_uv(r['from']), us_uv(r['to']), r.get('at', 0), 1.4) for r in layer.get('routes', [])]
    cast = [{'look': 'mascot', 'x': 250, 'scale': 1.5, 'talk': True, 'idle': False, 'keys': [{'at': 0.3, 'pose': 'point'}, {'at': 2.2, 'pose': 'explain'}]}] if host else []
    sc = real_map(US, frm, to, pins=[(u, l, t) for u, l, t in pins], arrows=arrows, cast=cast)
    for pin in sc['background'].get('pins', []):
        if not pin.get('label'):
            pin.pop('label', None)
    return sc


for key, det in list(D.items()):
    if key in KEEP_DRAWN or 'replace' in det:
        continue
    layers = det.get('screen') or det.get('layers') or []
    if len(layers) == 1 and layers[0].get('layer') == 'map':
        det['replace'] = on_real_map(layers[0], host='screen' in det)


# ---- trial (owner, 23 Oct): NASA satellite maps, period borders, talking close-ups ----
SAT = {'east': ('assets/maps/sat_east_us.jpg', (-90, -66, 30, 46)), 'carib': ('assets/maps/sat_caribbean.jpg', (-67, -59, 15, 20))}


def sat_uv(which, lonlat):
    lo0, lo1, la0, la1 = SAT[which][1]
    lon, lat = PLACES[lonlat] if isinstance(lonlat, str) else lonlat
    return [round((lon - lo0) / (lo1 - lo0), 4), round((la1 - lat) / (la1 - la0), 4)]


def sat_view(which, center, width_deg):
    lo0, lo1 = SAT[which][1][:2]
    u = sat_uv(which, center)
    return [u[0], u[1], round(width_deg / (lo1 - lo0), 3)]


def on_satellite(which, center, width_deg, end_width_deg, pins=(), arrows=(), borders=(), host=True):
    sc = real_map(SAT[which][0], sat_view(which, center, width_deg), sat_view(which, center, end_width_deg),
                  pins=[(sat_uv(which, pl), lab, t) for pl, lab, t in pins],
                  arrows=[(sat_uv(which, a), sat_uv(which, b), t, dur) for a, b, t, dur in arrows],
                  cast=[{'look': 'mascot', 'x': 250, 'scale': 1.5, 'talk': True, 'idle': False, 'keys': [{'at': 0.3, 'pose': 'point'}, {'at': 2.2, 'pose': 'explain'}]}] if host else [])
    sc['template'] = 'stage-satellite-map'
    if borders:
        sc['background']['borders'] = [{'points': [{'uv': sat_uv(which, q)} for q in pts], 'at': t, 'label': lab} for pts, lab, t in borders]
    return sc


# Virginia as it was in 1790: it still took in West Virginia and Kentucky (Kentucky became a state in June 1792).
# Outline traced along the Ohio River, the North Carolina line, the Pennsylvania line and the Potomac.
VIRGINIA_1790 = [(-75.9, 36.55), (-81.7, 36.59), (-83.7, 36.6), (-88.1, 36.5), (-89.4, 36.5), (-89.13, 37.0), (-88.1, 37.5),
                 (-86.5, 37.95), (-85.8, 38.3), (-84.8, 39.1), (-83.0, 38.7), (-82.6, 38.4), (-81.7, 39.2), (-80.7, 39.7),
                 (-80.52, 40.64), (-80.52, 39.72), (-79.48, 39.72), (-79.48, 39.2), (-78.5, 39.55), (-77.7, 39.3),
                 (-77.12, 38.93), (-77.04, 38.8), (-76.3, 38.0), (-76.0, 36.9)]

TRIAL = {
    '091': on_satellite('carib', 'Nevis', 6, 3.2, pins=[('Nevis', 'Nevis', '@Nevis')]),
    '092': on_satellite('carib', [-63.7, 17.4], 4.5, 4, pins=[('Nevis', 'Nevis', 0), ('St Croix', 'St Croix', '@Croix')], arrows=[('Nevis', 'St Croix', 0.6, 1.6)]),
    '206': on_satellite('east', [-81.8, 37.9], 20, 13.5, pins=[('Potomac', 'Potomac', '@Potomac')], borders=[(VIRGINIA_1790, 'Virginia, 1790', '@Virginia')]),
    '454': on_satellite('east', [-77.5, 40.0], 9, 7.5, pins=[('Carlisle', '12,950 militia', '@twelve')],
                        arrows=[('Philadelphia', 'Carlisle', 1.0, 1.4), ('New Jersey', 'Carlisle', 1.4, 1.6), ('Maryland', 'Fort Cumberland', 1.8, 1.4), ('Virginia', 'Fort Cumberland', 2.2, 1.4)]),
}
for k, v in TRIAL.items():
    D.setdefault(k, {})['replace'] = v

# talking close-ups: the host alone on the scene's own background, the camera pushing in on his face
for k in ('079', '094', '134'):
    D.setdefault(k, {})['replace'] = {'layout': 'stage', 'template': 'stage-talking-closeup', 'use_bg': True, 'ground': 1000,
                                      'characters': [{'look': 'mascot', 'x': 960, 'scale': 1.6, 'talk': True, 'idle': False,
                                                      'keys': [{'at': 0.2, 'pose': 'explain'}, {'at': 1.0, 'gesture': 'beat', 'dur': 1.2}, {'at': 2.4, 'pose': 'pointUp', 'brows': 'raised'}, {'at': 3.6, 'pose': 'explain'}]}],
                                      'camera': {'keys': [{'at': 0, 'zoom': 1.9, 'follow': 0, 'dur': 0}]}}


# ---- test A (owner, 23 Oct): clean animated vector maps with the real 1790 borders ----
# Borders: Newberry Library, Atlas of Historical County Boundaries, U.S. Historical States and Territories
# (state of 20 June 1790), queried from its ArcGIS feature service into assets/borders/states_1790.geojson.
import json as _json
from pathlib import Path as _P

_GEO = _json.loads((_P(__file__).resolve().parents[4] / 'noesis_studio/projects/ep04_duel/assets/borders/states_1790.geojson').read_text(encoding='utf-8'))


def _simplify(pts, tol):
    if len(pts) < 4:
        return pts
    (x0, y0), (x1, y1) = pts[0], pts[-1]
    dx, dy = x1 - x0, y1 - y0
    n = (dx * dx + dy * dy) ** 0.5 or 1e-9
    dmax, imax = 0, 0
    for i in range(1, len(pts) - 1):
        d = abs(dy * pts[i][0] - dx * pts[i][1] + x1 * y0 - y1 * x0) / n
        if d > dmax:
            dmax, imax = d, i
    if dmax <= tol:
        return [pts[0], pts[-1]]
    return _simplify(pts[:imax + 1], tol)[:-1] + _simplify(pts[imax:], tol)


def rings_1790(name, tol=0.04):
    out = []
    for f in _GEO['features']:
        if f['properties']['FULL_NAME'] != name:
            continue
        g = f['geometry']
        polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        for poly in polys:
            ring = [[round(x, 3), round(y, 3)] for x, y in poly[0]]
            if len(ring) > 8:
                # a closed ring: split at the point farthest from the start, simplify each half
                far = max(range(len(ring)), key=lambda i: (ring[i][0] - ring[0][0]) ** 2 + (ring[i][1] - ring[0][1]) ** 2)
                out.append(_simplify(ring[:far + 1], tol)[:-1] + _simplify(ring[far:], tol))
    out.sort(key=len, reverse=True)  # the mainland first: labels sit at its middle
    return out


ALL_1790 = [f['properties']['FULL_NAME'] for f in _GEO['features']]
MAP_LOOK = {'base': 'parchment', 'map': {'sea': '#2f5f80', 'land': '#efe4c8', 'border': '#9c8a64', 'highlight': '#d9482b',
                                         'highlight2': '#f2b632', 'label': '#1d1d1d', 'glow': '#3b6d8f'}}


def vector_map(center, width, to, regions, pins=(), routes=(), host=True):
    """A full-frame clean vector map: the 1790 states drawn thin, the named ones outlined and filled on cue."""
    base = [{'rings': rings_1790(n, 0.06), 'base': True} for n in ALL_1790]
    hl = [dict({'rings': rings_1790(n), 'at': t, 'color': c}, **({'label': lab} if lab else {})) for n, lab, t, c in regions]
    layer = {'layer': 'map', 'view': {'from': {'center': center, 'width': width}, 'to': {'center': to[0], 'width': to[1]}},
             'regions': base + hl}
    if pins:
        layer['pins'] = [{'place': pl, 'label': lab, 'at': t} for pl, lab, t in pins]
    if routes:
        layer['routes'] = [{'from': a, 'to': b, 'at': t} for a, b, t in routes]
    sc = {'layout': 'full', 'template': 'full-vector-map', 'theme': MAP_LOOK, 'layers': [layer]}
    if host:
        sc['host'] = {'side': 'left', 'at': 0.4, 'idle': False, 'keys': [{'at': 0.6, 'pose': 'point'}, {'at': 2.4, 'pose': 'explain'}]}
    return sc


TEST_A = {
    '048': vector_map('Pennsylvania', 16, ('Pennsylvania', 9), [('Pennsylvania', '75 to 1', '@Pennsylvania', 'accent')]),
    '060': vector_map('Massachusetts', 18, ('Massachusetts', 8), [('Massachusetts', 'Massachusetts, with Maine', '@Massachusetts', 'accent')]),
    '181': vector_map([-72.0, 43.5], 16, ([-71.5, 43.8], 11), [(n, None, 0.4 + 0.3 * i, 'accent') for i, n in enumerate(['Massachusetts', 'New Hampshire', 'Connecticut', 'Rhode Island'])]),
    '206': vector_map([-80.5, 37.8], 22, ([-81.5, 37.8], 15), [('Virginia', 'Virginia, 1790', '@Virginia', 'accent'), ('Maryland', 'Maryland', '@Maryland', 'accent2')], pins=[('Potomac', 'Potomac', '@Potomac')]),
}
for k, v in TEST_A.items():
    D.setdefault(k, {})['replace'] = v


# ---- test (owner, 23 Oct): portraits as paper prints on their own blurred, paper-grained background ----
def paper_print(name, tilt):
    proj = _P(__file__).resolve().parents[4] / 'noesis_studio/projects/ep04_duel'
    bg = f'assets/fit/{name}_1920.jpg'
    if not (proj / bg).exists():
        bg = next(f'assets/images/{q.name}' for q in (proj / 'assets/images').glob(name + '.*'))
    # owner, 24 Oct: the background holds still (paper grain over a moving picture looked stuck)
    return {'layout': 'stage', 'template': 'stage-paper-print', 'ground': 1080, 'characters': [],
            'background': {'image': bg, 'blur': 26, 'dim': 0.3},
            'cutouts': [{'file': f'assets/paper/{name}.png', 'x': 960, 'y': 1040, 'h': 960, 'tilt': tilt, 'enter': 'pop', 'motion': 'none'}]}


# owner, 24 Oct: every full-screen portrait is a paper print (torn white edge, soft shadow) on its blurred copy
PORTRAITS = {'003': 'burr_portrait', '004': 'hamilton_trumbull', '071': 'hancock_copley', '090': 'hamilton_trumbull_1792',
             '096': 'hamilton_trumbull', '143': 'madison_portrait', '174': 'jefferson_peale', '340': 'willing_portrait',
             '367': 'duer_portrait', '396': 'bagehot_portrait', '433': 'hamilton_trumbull_1792', '468': 'washington_stuart',
             '474': 'jefferson_peale', '475': 'hamilton_trumbull', '491': 'jefferson_peale', '496': 'gallatin_portrait',
             '532': 'hosack_portrait', '548': 'hamilton_trumbull', '588': 'clinton_portrait', '594': 'madison_portrait',
             '607': 'jackson_portrait'}
for _i, (_k, _n) in enumerate(PORTRAITS.items()):
    D.setdefault(_k, {})['replace'] = paper_print(_n, 1.4 if _i % 2 else -1.6)
