from dsl import *

OB = lambda x=960, face='neutral', **k: A('obama', x, face, **k)
FR = lambda x=1320, face='worried', **k: A('@frank', x, face, **k)
RACE = lambda frm, pace, at, **k: xp(frm, 'race', runners=[{'label': 'the phrase', 'kind': 'phrase', 'text': 'death panel', 'pace': pace, 'at': 0.1}, {'label': 'the provision', 'kind': 'book', 'text': 'Sec. 1233', 'pace': 0.05, 'at': 0.1}], start=at, **k)

SHOTS = [
    chap('On August 7, Sarah Palin', 3, 'The claim that outran the bill'),
    med('published a Facebook statement', 'post', name='Sarah Palin', handle='Facebook', text='a statement about the health debate', look='lady', spot=('Facebook', '7 Aug 2009', 'Aug 2009')),
    txt('It introduced the phrase', 'definition', term='"death panel"', kind='phrase', meaning='introduced into the dispute on August 7', at='death panel', date='7 Aug 2009'),
    sc('The allegation pictured officials', 'hearing_eve', [A('p:civil_servant', 620, 'smug'), A('p:regulator', 900, 'smug'), A('p:retiree', 1400, 'scared', -1, keys=[K('deserved', 'panic')])],
       [L('pictured', 'the allegation pictured this', 'red'), L('deserved care', 'officials judging who deserved care')], gag=True),
    RACE('It attached a frightening', 0.25, 'frightening', finish='most people'),
    st('FactCheck .org examined the', E('newspaper', 0.2, headline='FactCheck.org', caption='checked against the legislation'), pills=[('following week', 'the following week')], glance=True, dress='desk'),
    xp('Its account preserved the', 'versus', sides=[{'prop': 'megaphone', 'title': 'the political charge', 'at': 'political charge'}, {'prop': 'law_book_stack', 'title': 'the actual provision', 'at': 'actual provision'}]),

    photo('Section 1233 of the', 'documents/s9_page_425.png', 'Section 1233: advance care planning consultation', at='advanced care', pan='down', credit='H.R. 3200, U.S. Government Publishing Office'),
    sc('It proposed Medicare coverage', 'hospital', [A('p:doctor', 760, 'neutral', act=[('conversation', 'lean_in')]), A('p:retiree', 1160, 'neutral', -1)], [L('conversation', 'a conversation between a patient and a practitioner')]),
    txt('The text described subjects', 'list', title='Section 1233', items=['living wills', 'someone authorized to make decisions for a patient'], ticks=[], at='living wills'),
    sc('Paying for a consultation', 'hospital', [A('p:doctor', 760, 'happy', keys=[K('time', 'point')]), A('p:retiree', 1160, 'happy', -1)], [L('time', 'time to discuss choices', 'green')], props=[{'prop': 'wall_clock', 'x': 960, 'y': 300, 'scale': 0.6}]),
    st("The proposal didn't create", E('document', 'panel', look='paper', heading='The proposal', lines=["didn't create the panel Palin described"], highlight=0), stamps=[('Palin described', 'not in the text')], pose=[("didn't", 'arms_crossed')], dress='desk'),
    doc('The difference rests in', 'bill', heading='H.R. 3200, Sec. 1233', lines=['Advance care planning consultation', 'a covered service'], highlights=[{'line': 1, 'at': 'covered service'}]),

    st("That is this episode's", E('board', 0.2, text='Myth check', sub='the death-panel allegation'), dress='board', pose=[('myth', 'point')]),
    ch('The death panel allegations', 'said', columns=[{'name': 'the allegation', 'look': 'lady', 'lines': ['officials judging whether people deserved care']}, {'name': 'the proposal', 'look': 'doctor', 'lines': ['Medicare coverage for a consultation']}], start=0.3),
    st('People could object to', E('icons', 'spending', items=[{'prop': 'money_bag', 'label': "the legislation's spending"}, {'prop': 'handcuffs', 'label': 'its coverage requirements'}]), stamps=[('becoming true', 'still not true')]),
    st('Keeping those arguments distinct', E('compare', 0.2, panels=[{'title': 'a false account of a section', 'lines': [], 'colour': '#c8372b'}, {'title': 'a genuine argument about the law', 'lines': [], 'colour': '#2f7bb9'}]), pose=[('distinct', 'count_2')]),
    xp('A false account of', 'versus', sides=[{'prop': 'X_mark', 'title': 'a false account', 'at': 0.1, 'lines': [{'text': "doesn't answer a genuine argument", 'at': 'answer'}]},
       {'prop': 'scales_of_justice', 'title': 'a genuine argument', 'at': 'A genuine', 'lines': [{'text': "doesn't make a false account accurate", 'at': 'accurate'}]}]),
    st('The specific claim needed', E('picture', 0.2, look='plain', file='assets/documents/s9_page_424.png', marks=[{'kind': 'magnifier', 'box': [0.2, 0.3, 0.5, 0.2], 'at': 1.0}], caption='the words Congress was considering'), glance=True, dress='desk'),
    xp('That check leaves the', 'race', runners=[{'label': 'the imagined panel', 'kind': 'phrase', 'text': 'death panel', 'pace': 0, 'at': 0.1}], finish='support', heading='without support'),

    mp('Obama addressed the rumor', [-78, 41], 26, to=([-71, 43], 9), pins=[{'at': 'Portsmouth', 'place': [-70.76, 43.07], 'label': 'Portsmouth, New Hampshire', 'side': 'left'}], spot=('August 11', '11 Aug 2009', '7 Aug 2009')),
    sc('He explained that the', 'townhall', [OB(1300, facing=-1, keys=[K('explained', 'point')])], [L('consultations', 'consultations about end-of-life care')], crowd=crowd(34, 'rows', 'calm', facing=1300), date='11 Aug 2009'),
    sc('The setting placed the', 'townhall', [OB(1300, 'worried', facing=-1)], [L('same kind', 'the same kind of public forum')], crowd=crowd(34, 'rows', 'calm', facing=1300, reactions=[{'at': 'questions', 'react': 'stand'}]), date='11 Aug 2009', push=1.08),
    xp('His response had to', 'route', stops=[{'label': 'correct a claim', 'state': 'ahead'}, {'label': 'explain his proposal', 'state': 'ahead', 'at': 'explaining'}], token={'from': 0}, heading='first'),
    st('Time spent rebutting a', E('prop', 'Time', prop='stopwatch', label="a version he hadn't proposed"), brows=[(0, 'worried')], pose=[('proposed', 'shrug')]),
    RACE('The argument had moved', 0.5, 0.2, finish='beyond the text'),

    med('The town hall confrontations', 'tv_news', chyron='Town hall confrontations', kicker='health reform', ticker='angry meetings draw attention', look='staffer_f', live=True),
    ch("Pew's study of the", 'hbar', 'the news agenda, August 3 to 9', labels=['health reform'], series=[{'values': [10], 'colour': '#cf4a3c'}], start=0.4, source='Pew (bar not to scale)'),
    sc('A public hearing about', 'townhall', [A('p:congressman', 1380, 'worried', -1, keys=[K('argument', 'panic')]), A('p:cameraman', 300, 'neutral')], [L('televised argument', 'a televised argument')],
       crowd=crowd(30, 'rows', 'angry', facing=1380, reactions=[{'at': 'argument', 'react': 'boo'}])),
    sc('That made the meetings', 'living', [A('p:voter_old', 720, 'worried', act=[(0.2, 'stare_at_screen')]), A('p:retiree', 1080, 'angry', act=[(0.2, 'stare_at_screen')])], [L('beyond', 'beyond the people in the room')]),
    mp('An exchange in a', [-96, 38], 50, markers=[{'at': 'district', 'place': [-90, 38.6], 'kind': 'number', 'n': 1, 'label': 'a congressional district'}],
       routes=[{'at': 'national', 'dur': 1.2, 'points': [[-90, 38.6], [-83, 40], [-77.04, 38.9]], 'arrow': True, 'colour': '#c8372b'}], pins=[{'at': 'Washington', 'place': [-77.04, 38.9], 'label': 'was Washington listening?', 'side': 'left'}]),

    sc('The format gave members', 'townhall', [A('p:congresswoman', 1380, 'worried', -1, keys=[K('explain', 'hold')])], [L('difficult task', 'a difficult task')], crowd=crowd(30, 'rows', 'angry', facing=1380)),
    xp('A long explanation of', 'race', runners=[{'label': 'a shouted accusation', 'kind': 'phrase', 'text': '!!!', 'pace': 0.3, 'at': 'shouted'}, {'label': 'a long explanation of financing', 'kind': 'book', 'text': 'financing', 'pace': 0.05, 'at': 0.1}], start='shouted', finish='the news'),
    med('A representative could leave', 'tv_news', chyron='One confrontation', kicker='a short report', ticker='several subjects discussed', look='staffer', live=False),
    st('The coverage study shows', E('document', 0.2, look='paper', heading='the coverage study', lines=['why those meetings deserved attention'], highlight=0), dress='desk'),
    sc("It doesn't prove that", 'main_street', [A('p:voter_old', 520, 'angry', keys=[K('most visible', 'cheer')]), A('p:teacher', 900, 'neutral'), A('p:shopkeeper', 1200, 'neutral', -1), A('p:student', 1500, 'neutral', -1)],
       [L('most visible', 'the most visible', 'red'), L('every constituent', 'not every constituent')]),

    mp('On August 18, Representative', [-74, 41.8], 12, to=([-71, 41.7], 5), pins=[{'at': 'Dartmouth', 'place': [-70.97, 41.61], 'label': 'Dartmouth, Massachusetts', 'side': 'left'}], spot=('August 18', '18 Aug 2009', '11 Aug 2009')),
    sc('A woman displayed an', 'senior', [FR(1250, facing=-1), A('p:protester', 620, 'angry', variant='female', keys=[K('challenged', 'point')])], [L('challenged', 'challenged Frank')],
       focus={'at': 'Frank', 'actor': 0, 'label': 'Barney Frank'}, holds=[{'prop': 'campaign_sign', 'actor': 1, 'at': 'displayed'}], date='18 Aug 2009'),
    sc('He answered by comparing', 'senior', [FR(1250, 'smug', facing=-1, keys=[K('comparing', 'point')]), A('p:protester', 620, 'angry', variant='female')],
       says=[{'at': 'arguing', 'actor': 0, 'text': 'like arguing with a dining room table'}], props=[{'prop': 'school_desk', 'x': 930, 'y': 760, 'scale': 0.9, 'at': 'dining'}], date='18 Aug 2009', gag=True),
    med("WBUR's account also described", 'front_page', paper='WBUR', headline='Frank tries to explain the tax effects of proposals', dateline='August 2009'),
    xp('The confrontation occupied the', 'versus', sides=[{'prop': 'megaphone', 'title': 'the confrontation', 'at': 0.1}, {'prop': 'tax_form', 'title': 'the policy', 'at': 'policy', 'lines': [{'text': 'the same meeting', 'at': 'same meeting'}]}]),

    xp('It placed a lawmaker', 'race', runners=[{'label': 'a few seconds', 'kind': 'phrase', 'text': 'TV', 'pace': 0.4, 'at': 0.1}], start='compress', finish='a few seconds'),
    xp('Frank could answer the', 'versus', sides=[{'look': 'standin:frank', 'title': 'answer the accusation', 'at': 0.1}, {'prop': 'law_book_stack', 'title': 'return to the proposal', 'at': 'return'}]),
    med('His reply became a', 'tv_news', chyron='"A dining room table"', kicker='Barney Frank', look='staffer', live=False),
    sc('A meeting intended to', 'senior', [FR(1250, 'neutral', facing=-1), A('p:retiree', 560, 'neutral'), A('p:voter_old', 820, 'neutral')], [L('access', 'access to a representative'), L('traveled', 'an exchange that traveled beyond the room', 'red')]),
    RACE("The accusation didn't have", 0.3, 0.2, finish="the member's attention"),
    st('It had already changed', E('word', 'changed', text='what he was answering', tone='red'), pose=[('changed', 'shrug')], dress='chalk'),

    st('Public opinion had to', E('prop', 'separately', prop='binoculars', label='examined separately'), pose=[('separately', 'hand_to_chin')]),
    st("KFF's August tracking poll", E('poll', 'slim majority', title='KFF, August: move forward with reform', bars=[{'label': 'a slim majority favoring', 'value': 53, 'colour': '#3a9b5c'}], note='tracking poll'), spot=('August', 'Aug 2009', '18 Aug 2009'), dress='desk'),
    st('The same research described', E('document', 'concern', look='paper', heading='The same research', lines=['concern about the proposals'], highlight=0), brows=[(0, 'worried')], dress='desk'),
    xp('Support for doing something', 'versus', sides=[{'prop': 'check_mark', 'title': 'doing something', 'at': 0.1}, {'prop': 'law_book_stack', 'title': 'a specific plan', 'at': 'specific plan', 'lines': [{'text': 'different measurements', 'at': 'different'}]}]),
    sc('A legislator could point', 'capitol', [A('p:congresswoman', 960, 'worried', keys=[K('point', 'point'), K('opposition', 'shrug')])], [L('dissatisfaction', 'dissatisfaction with insurance'), L('opposition', 'opposition to the bill', 'red')]),
    st('The existence of a', E('prop', 'details', prop='wrench', label="couldn't settle the details"), pose=[('details', 'shrug')]),

    st('That distinction explains part', E('word', 0.3, text='a single public verdict', tone='red'), marks=[{'at': 'problem', 'kind': 'strike', 'x': 1200, 'y': 420, 'w': 620}], dress='board'),
    xp('People heard broad goals', 'scale', left={'label': 'broad goals', 'items': [{'prop': 'hearts', 'at': 0.2, 'weight': 2}]}, right={'label': 'claims about provisions', 'at': 'claims', 'items': [{'prop': 'megaphone', 'at': 'claims', 'weight': 2}]}),
    ch('Agreement with a goal', 'before_after', before={'title': 'agreed with a goal', 'lines': ['not bound to the financing plan']}, after={'title': 'opposed a provision', 'lines': ["didn't want the old system preserved"]}, start=0.3),
    st('Polls asked specific questions', E('prop', 'specific', prop='ballot_paper', label='specific questions'), pose=[('specific', 'point')]),
    sc('Washington needed votes on', 'house', [A('p:congressman', 700, 'neutral', act=[('votes', 'vote_cast')]), A('p:congresswoman', 1200, 'neutral', -1)], [L('text', 'votes on a text')]),
    xp('The public debate could', 'beam', items=[{'label': 'the text', 'prop': 'law_book_stack', 'at': 0.1}, {'label': 'the broader idea of change', 'prop': 'balloon', 'at': 0.1}], moves=[{'at': 0.1, 'to': 0}, {'at': 'shifting', 'to': 1}, {'at': 'broader', 'to': 0}]),

    sc('The controversy also gave', 'march', crowd=crowd(50, 'march', 'angry', signs=[{'text': 'death panel', 'share': 0.4}]), labels=[L('language', 'language carried from one meeting to another')]),
    xp('A phrase could unite', 'flow', sources=[{'look': 'pack:retiree', 'label': 'one objection', 'at': 0.2}, {'look': 'pack:voter_young', 'label': 'another', 'at': 0.5}, {'look': 'pack:farmer', 'label': 'another', 'at': 0.8}], into={'label': 'one phrase', 'at': 'phrase'}),
    sc('Once that phrase framed', 'briefing', [A('p:press_secretary', 960, 'worried', keys=[K('repeatedly', 'facepalm' if False else 'shrug')])], [L('repeatedly', 'respond to it, repeatedly', 'red')], props=[{'prop': 'lectern_with_mics', 'x': 960, 'y': 900, 'front': True}]),
    xp('The resulting exchange could', 'versus', sides=[{'prop': 'law_book_stack', 'title': 'seemed', 'at': 0.1, 'lines': [{'text': 'more settled, more threatening', 'at': 'settled'}]}, {'prop': 'wrench', 'title': 'was', 'at': 'still undergoing', 'lines': [{'text': 'still undergoing revision', 'at': 'revision'}]}]),
    st('Health reform occupied the', E('tv', 0.2, caption='Health reform', label="attention alone didn't indicate support"), brows=[(0, 'up')]),
    st('An argument can dominate', E('prop', 'dominate', prop='radio', label='difficult to resolve'), pose=[('difficult', 'hand_on_hip')], dress='desk'),

    sc('Congress returned with the', 'capitol_dusk', [], [L('unfinished', 'the legislation still unfinished')], spot=('returned', 'Sep 2009', 'Aug 2009'), cam=0.06),
    sc('Obama needed to state', 'oval', [OB(960, keys=[K('large enough', 'hips')])], [L('large enough', 'a setting large enough')]),
    route('The next vote was', 1, heading='the next vote was waiting'),
    sc('He chose a joint', 'house_night', [OB(960, keys=[K('joint', 'point')])], [L('joint session', 'a joint session of Congress', caps=True)], props=[{'prop': 'lectern_with_mics', 'x': 960, 'y': 900, 'front': True}]),
    xp('It would put the', 'versus', sides=[{'look': 'pack:congressman', 'title': 'one party', 'colour': '#f1d5cf', 'at': 'both parties'}, {'look': 'pack:congresswoman', 'title': 'the other', 'colour': '#d6e4f1', 'at': 'both parties', 'lines': [{'text': 'the same chamber', 'at': 'same chamber'}]}]),
    med('It would also give', 'tv_news', chyron='An audience far beyond a local town hall', kicker='anyone who interrupted him', look='staffer_f', live=True),
]
