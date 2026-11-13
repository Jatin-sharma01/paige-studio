"""Chapter 1 beat authoring. Only appends after the original 27 rows."""
import json
from pathlib import Path

P = Path(__file__).resolve().parents[1]
path = P / 'beats.json'
original = path.read_text(encoding='utf-8')
data = json.loads(original)
rows = []

def add(start, template, **kw):
    row = dict(from_=start, template=template, **kw)
    row['from'] = row.pop('from_')
    rows.append(row)
    return row

def studio(start, kind, at, **kw):
    return add(start, 'studio', exhibits=[dict(kind=kind, at='@'+at, **kw)])

def word(start, text, at=None, tone='ink'):
    return studio(start, 'word', at or text, text=text, tone=tone)

def doc(start, heading, at=None, lines=None):
    return studio(start, 'document', at or heading, look='paper', heading=heading, lines=lines or [])

def count(start, value, at, label, prefix='', suffix=''):
    return studio(start, 'count', at, value=value, label=label, prefix=prefix, suffix=suffix)

def fact(start, text, at=None):
    return add(start, 'card', kind='fact', text=text, at='@'+(at or text))

def scene(start, label, at=None, actors=None, **kw):
    return add(start, 'scene', set='oval', actors=actors or [], labels=[dict(at='@'+(at or label), x=960, y=180, text=label)], **kw)

def loc(start, label, lon, lat, at=None, width=28, **kw):
    return add(start, 'map', terrain='us', host=True,
               view=dict(from_=dict(center=[lon, lat-1], width=width)),
               pins=[dict(at='@'+(at or label), place=[lon,lat], label=label, side='right')], **kw)

def photo(start, file, caption, at=None):
    return add(start, 'card', kind='photo', file='assets/fit/'+file+'_1920.jpg', caption=caption, at='@'+(at or caption))

def spot(row, at, before, after):
    row['spotlight'] = dict(at='@'+at, **{'from':before, 'to':after})

doc('Before Iowa', 'national polls', 'national polls', ['Black voters backing Hillary Clinton'])
fact('Many assumed', 'white voters would never elect a Black president', 'white voters')
word('The Iowa result', 'broke that belief', tone='blue')
loc('Three weeks later', 'South Carolina', -80.9, 34, width=32)
count('handing Obama', 29, 'twenty-nine', 'victory over Clinton', suffix=' point')
scene('Money poured', 'Chicago headquarters', actors=[dict(look='staffer',x=760),dict(look='staffer_f',x=1160)],
      props=[dict(prop='banknote',x=1320,y=660,scale=.65,at='@Money')])
count('The campaign raised', 32, 'thirty-two', 'January 2008 alone', prefix='$',suffix=' million')
studio('mostly through online', 'icons', 'twenty-five', items=[dict(prop='banknote',label='twenty-five'),dict(prop='banknote',label='fifty dollars')])
rows[-1]['exhibits'] = [dict(kind='count',value=25,prefix='$',label='online checks',at='@twenty-five'),dict(kind='count',value=50,prefix='$',label='online checks',at='@fifty')]
word('That broke', 'big donors', 'big donors',tone='red')['stamps']=[dict(text='broke',at='@broke',x=1200,y=760)]
rows[-1]['gag']=True
add('The crowds', 'scene', set='grant_park', crowd=dict(look='voter',count=8,x0=420,x1=1660,keys=[dict(at='@tens of thousands',pose='cheer')]),labels=[dict(at='@outdoor stadiums',x=960,y=180,text='outdoor stadiums')])
word('His message was simple', 'His message was simple', 'message')
studio('He told voters', 'compare', 'red America', panels=[dict(title='red America',lines=[],colour='#c8372b'),dict(title='blue America',lines=[],colour='#2f7bb9')])
word('were an illusion', 'an illusion', 'illusion',tone='purple')
spot(doc('Then in March', 'a videotape', 'videotape'), 'March 2008','January 2008','March 2008')
loc('ABC News broadcast', "Trinity United Church of Christ", -87.62,41.7,at='Trinity',width=30)
count('Obama had belonged',20,'twenty years','belonged to the church',suffix=' years')
spot(doc('Its pastor', 'Reverend Jeremiah Wright', 'Reverend Jeremiah Wright'), '1992','2008','1992')
fact('He had baptized', 'He had baptized their daughters', 'baptized')
doc("The title of Obama's book", 'The Audacity of Hope', 'The Audacity of Hope')
spot(word('came directly', 'a sermon Wright delivered', 'sermon'), '1990','1992','1990')
spot(fact('In the broadcast clips', 'Wright stood at the pulpit in colorful robes', 'Wright'), 'broadcast clips','1990','2008')
doc('He told his congregation', 'He told his congregation', 'congregation', ['the United States government'])
word('had manufactured', 'manufactured the HIV virus', 'manufactured',tone='red')
doc('He said American', 'He said', 'He said', ['American foreign policy', 'the September 11 attacks'])
fact('Then he shouted', 'cable news played on loop', 'cable news')
doc('God damn America', 'God damn America', 'God damn America', ['for treating our citizens as less than human'])['note']='Script [S5]: quotation attributed to Wright; never presented as a historical fact about HIV or September 11.'
scene('Inside campaign headquarters', 'internal numbers drop', 'internal numbers', actors=[dict(look='staffer',x=760,face='worried'),dict(look='staffer_f',x=1160,face='worried')])
add('David Plouffe called', 'scene', gag=True, set=dict(kind='sea',sky='day',ships=[dict(x=960)]),labels=[dict(at='@direct hit',x=960,y=190,text='a direct hit to the ship')],note='Explicit visual metaphor from Plouffe’s wording, script [S6]; not a depiction of an actual ship attack.')
loc('In Pennsylvania', 'Pennsylvania',-77.2,40.9,width=30)
count('dropping Obama',8,'eight points','dropping Obama',suffix=' points')
doc('For four years', "the country's racial wounds", 'racial wounds')
fact('Now millions', 'watching his pastor damn the nation', 'watching')
doc('Advisers urged', 'a dry statement', 'dry statement')
studio('fire the pastor', 'icons', 'fire the pastor',items=[dict(prop='tv_camera',label='avoid television cameras',crossed=True)])
word('Obama refused', 'Obama refused', 'refused',tone='red')
loc('He decided to answer', 'Philadelphia',-75.16,39.95,at='Philadelphia',width=28)
doc('and worked on the draft', 'the draft', 'draft', ['late into the night'])
spot(loc('On the morning of March', 'National Constitution Center',-75.15,39.95,at='National Constitution Center',width=28),'March 18','2008','March 18, 2008')
count('Flanked by American flags',37,'thirty-seven','spoke',suffix=' minutes')
fact("He didn't pretend", "He didn't pretend Wright's words were harmless", "Wright's words")
doc('But he refused', 'an outspoken family member', 'family member')
word('Then he did something', 'political consultants warn against', 'political consultants')
fact('he validated', 'the grievances of both sides', 'grievances')
doc('He described the anger', 'Black communities', 'communities')
word('rooted in centuries', 'slavery', 'slavery',tone='red')
doc('Jim Crow laws', 'Jim Crow laws', 'Jim Crow', ['discriminatory housing loans'])
scene('But then he turned', 'working-class white families', 'working class white families',actors=[dict(look='worker',x=760),dict(look='voter',x=1160)])
studio('He pointed out', 'icons','factory workers',items=[dict(prop='briefcase',label='jobs get shipped overseas')])
word('and their pensions vanish', 'nobody bailed them out', 'nobody',tone='red')
doc('When those families', 'affirmative action', 'affirmative action')
fact("their children didn't", 'their resentment was real', 'resentment')
word('The speech steadied', 'steadied the campaign', 'steadied',tone='blue')
studio('Editorial boards', 'prop','Editorial boards',prop='newspaper',label='praised it')
fact('Yet weeks later', 'the issue returned with fury', 'fury')
spot(loc('On April 28', 'National Press Club',-77.03,38.9,at='National Press Club',width=28),'April 28','March 18, 2008','April 28, 2008')
doc('Wright mocked', 'Wright mocked the media', 'mocked')
word('and accused the Obama', 'political posturing',tone='red')
fact('The performance forced', "forced Obama's hand", 'forced')
loc('The next morning', 'North Carolina',-78.6,35.8,width=32)
doc('publicly severing', 'severing his ties with Wright', 'severing')
word('and expressing outrage', 'outrage',tone='red')
fact('Days later', 'another comment surfaced', 'comment')
loc('At a private fundraiser', 'San Francisco',-122.42,37.77,width=32)
word('why working', 'small Pennsylvania towns', 'small Pennsylvania towns')
doc('Mayhill Fowler', 'Mayhill Fowler', 'Mayhill Fowler', ['an independent writer', 'the Huffington Post'])
count('Obama said',25,'twenty-five','jobs had been gone',suffix=' years')
fact('He added', 'they get bitter', 'bitter')
doc('they cling', 'guns or religion', 'guns or religion')
word('or antipathy', 'people who aren’t like them', 'people who aren’t like them',tone='red')
doc('or anti -immigrant', 'anti-immigrant sentiment', 'anti -immigrant', ['anti-trade sentiment'])
fact('as a way', 'explain their frustrations', 'explain')
doc('The tape leaked', 'two weeks before the Pennsylvania primary', 'two weeks')
photo('Hillary Clinton seized', 'hillary_clinton_2008_campaign', 'Hillary Clinton', 'Hillary Clinton')
word('John McCain attacked', 'John McCain', 'John McCain',tone='red')
spot(loc('On April 16', 'Philadelphia',-75.15,39.95,at='Philadelphia',width=28), 'April 16','April 28, 2008','April 16, 2008')
doc('Moderated by', 'Charles Gibson and George Stephanopoulos', 'Charles Gibson')
count('the first forty-five',45,'forty-five','symbolic controversies',suffix=' minutes')
doc('Stephanopoulos pressed', 'Bill Ayers', 'Bill Ayers')
studio('and his failure', 'prop','American flag lapel pin', prop='question',label='an American flag lapel pin')
fact('Gibson pressed', 'guns or religion', 'guns or religion')
doc('The debate drew', 'cable controversies', 'cable controversies', ['the housing meltdown'])
word('but it proved', 'cultural combat',tone='red')
count('Obama lost',10,'ten points','lost the Pennsylvania primary',suffix=' points')
spot(doc('On June 3', 'the Democratic nomination', 'Democratic nomination'), 'June 3','April 16, 2008','June 3, 2008')
spot(loc('On August 28', 'Denver',-104.99,39.74,at='Denver',width=32),'August 28','June 3, 2008','August 28, 2008')
photo('to watch him accept', 'obama_denver_invesco_field_2008', 'accept the nomination', 'accept')
add('The stage featured', 'scene', set=dict(kind='exterior',sky='day',ground='grass',items=[dict(kind='columns',x=960)],fg=[dict(kind='bush',side='left')]),labels=[dict(at='@Greek columns',x=960,y=180,text='Greek columns'),dict(at='@imperial',x=960,y=300,text='mocked as imperial',tone='red')],gag=True,note='Script [S25]: the columns are literal; the imperial comparison is the quoted criticism, not an assertion about Obama.')
word('But the crowd', 'euphoric',tone='blue')
fact('The campaign had survived', 'survived its first major cultural tripwires', 'survived')
doc('But as the summer ended', 'a financial panic', 'financial panic')
word('If you want more', 'American power and finance', 'American power')
word('take a second', 'subscribe', 'subscribe',tone='red')

# Python-safe keyword spelling is converted before saving.
for row in rows:
    if row['template']=='map':
        row['view']['from']=row['view'].pop('from_')

# Preserve the existing rows and their formatting byte for byte.
tail = original.rfind('\n  ]')
assert len(data['shots']) == 27 or data['shots'][27]['from']=='Before Iowa'
if len(data['shots']) > 27:
    raise SystemExit('Already extended; edit beats.json directly for subsequent corrections.')
text = original[:tail] + ',\n\n' + ',\n\n'.join('    '+json.dumps(r,ensure_ascii=False) for r in rows) + original[tail:]
text=text.replace('"until": "old political assumptions"','"until": "hit subscribe"',1)
path.write_text(text,encoding='utf-8')
print(f'Appended {len(rows)} shots; total {27+len(rows)}; until hit subscribe.')
