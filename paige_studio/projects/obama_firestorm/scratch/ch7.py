from dsl import *

OB = lambda x=960, face='neutral', **k: A('obama', x, face, **k)
PE = lambda x=960, face='worried', **k: A('@pelosi', x, face, **k)
BR = lambda x=960, face='happy', **k: A('@brown', x, face, **k)
LECT = {'prop': 'lectern_with_mics', 'x': 960, 'y': 900, 'front': True}
MAIN = [{'label': 'House bill', 'state': 'done'}, {'label': 'Senate bill', 'sub': 'passed in December', 'state': 'done'}]


def two(frm, tok=None, branch_at=0.3, bstops=None, last='ahead', **k):
    stops = MAIN + [{'label': 'House accepts it', 'state': last, 'at': k.pop('accept_at', 0.2)}, {'label': 'the president', 'state': 'ahead'}]
    return xp(frm, 'route', k.pop('heading', 'two pieces of legislation'), stops=stops, token=tok or {'from': 1},
              branch={'from': 2, 'label': 'reconciliation: budget changes only', 'at': branch_at, 'stops': bstops or [{'label': 'House'}, {'label': 'Senate'}]}, **k)


SHOTS = [
    chap('On January 19, 2010, Scott', 6, 'The seat that changed the route'),
    sc('Brown won the Massachusetts', 'hq', [BR(960, keys=[K('won', 'cheer')])], [L('special election', 'the Massachusetts special election')], crowd=crowd(24, 'rows', 'cheer', reactions=[{'at': 'won', 'react': 'cheer'}]),
       focus={'at': 'Brown', 'actor': 0, 'label': 'Scott Brown'}, spot=('won', '19 Jan 2010', 'Jan 2010')),
    xp('He defeated Democrat Martha', 'versus', sides=[{'look': 'standin:brown', 'title': 'Scott Brown', 'colour': '#f1d5cf', 'at': 0.1, 'lines': [{'text': 'Republican', 'at': 0.3}]},
       {'look': 'standin:coakley', 'title': 'Martha Coakley', 'colour': '#d6e4f1', 'at': 'Martha', 'lines': [{'text': 'Democrat', 'at': 'Martha'}]}], date='19 Jan 2010'),
    st("left vacant by Ted", E('prop', 'vacant', prop='nameplate', label="Ted Kennedy's seat"), brows=[(0, 'sad')], pills=[('vacant', 'left vacant')], dress='desk'),
    med('Contemporary reporting described an', 'front_page', paper='Roll Call', headline='Brown wins huge upset in Massachusetts', dateline='January 19, 2010', sub='national consequences'),
    xp('Democrats had an unfinished', 'rollcall', 'the seat', sides=['Democratic caucus', ''], need=60, needLabel='60', blocs=[{'label': '', 'count': 60, 'at': 0.1}, {'label': '', 'count': 40, 'side': 'other', 'colour': '#cf4a3c', 'at': 0.1}],
       flip={'bloc': 0, 'count': 1, 'colour': '#cf4a3c', 'at': 'Republican', 'label': 'a Republican had just won the seat'}),
    st('The result supplied a', E('prop', 'warning', prop='exclamation', label='a political warning'), pills=[('formally', 'before it formally changed the membership')], brows=[(0, 'worried')]),

    sc('On January 21, Pelosi', 'briefing', [PE(keys=[K("couldn't", 'shrug')])], [L("couldn't pass", "the House couldn't pass the Senate bill", 'red')], props=[LECT],
       focus={'at': 'Pelosi', 'actor': 0, 'label': 'Nancy Pelosi', 'until': 'acknowledged'}, spot=('January 21', '21 Jan 2010', '19 Jan 2010'), out='whip'),
    txt('Members objected to provisions', 'list', title='Members objected to', items=['special state arrangements', 'a tax on high-cost insurance plans'], ticks=[], at='special state', date='21 Jan 2010'),
    st("The Democrats' problem reached", E('prop', 'sixtieth', prop='nameplate', label='beyond losing the sixtieth senator'), pose=[('beyond', 'point_right')], dress='desk'),
    sc('Their own House members', 'house', [A('p:congressman', 620, 'angry', keys=[K('terms', 'hips')]), A('p:congresswoman', 960, 'angry'), A('p:congressman', 1300, 'angry', -1, variant='alternate')], [L('terms', 'terms they would accept')]),
    ch('The speaker who would', 'before_after', before={'title': 'January', 'lines': ['lacked the votes']}, after={'title': 'March', 'lines': ['would deliver passage']}, start=0.3),

    sc('Obama also rejected an', 'oval', [OB(960, keys=[K('rejected', 'hips')])], [L('rejected', 'no push to act before Brown arrived', 'red')]),
    sc("In an interview with", 'tv_studio', [OB(1240, facing=-1, keys=[K('spoken', 'point')]), A('@stephanopoulos', 700, 'neutral')], says=[{'at': 'people of Massachusetts', 'actor': 0, 'text': 'the people of Massachusetts had spoken'}],
       focus={'at': 'George', 'actor': 1, 'label': 'George Stephanopoulos', 'until': 'said'}),
    xp('That commitment removed another', 'route', stops=[{'label': 'the election', 'state': 'done'}, {'label': 'act before Brown arrives', 'state': 'shut', 'at': 'removed'}, {'label': 'the changed membership', 'state': 'ahead', 'at': 'changed membership'}], token={'from': 0},
       heading='another possible response'),
    sc("Brown hadn't yet taken", 'capitol_snow', [BR(960, 'neutral')], [L('oath', 'not yet sworn in'), L('already changed', 'already changing decisions', 'red')]),
    st('A new route still', E('word', 'new route', text='a new route', sub='a coalition the House could support'), pose=[('route', 'present')]),

    sc('Brown took office on', 'senate', [BR(960, 'neutral', act=[('office', 'take_oath')])], [L('took office', 'Scott Brown took office')], spot=('February 4', '4 Feb 2010', '21 Jan 2010'), out='whip'),
    xp('The Senate then had', 'rollcall', 'the Senate, February 4', sides=['Democratic caucus', ''], need=60, needLabel='60',
       blocs=[{'label': 'Democrats', 'count': 57, 'at': '57'}, {'label': 'independents', 'count': 2, 'colour': '#e8ae2c', 'at': 'two independents'}, {'label': 'Republicans', 'count': 41, 'side': 'other', 'colour': '#cf4a3c', 'at': '41'}], date='4 Feb 2010'),
    photo('With those independents in', 'documents/s30_page_023.png', '59 members', at='59', pan='down', credit='U.S. Senate'),
    st('The arithmetic changed the', E('count', 'no longer', value=59, label='no longer 60 on its own', tone='red', instant=True), pose=[('arithmetic', 'hand_to_chin')], date='4 Feb 2010', dress='desk'),
    xp('To pass another ordinary', 'route', stops=[{'label': 'another ordinary version', 'state': 'done'}, {'label': 'end debate', 'sub': 'needs another vote', 'state': 'shut', 'at': 'another vote'}, {'label': 'passage', 'state': 'ahead'}], token={'from': 0, 'to': 1, 'at': 'united'},
       heading='united Republican resistance'),
    st('The December result no', E('prop', 'December', prop='calendar_page', label='the December coalition: gone'), pose=[('no longer', 'shrug')]),

    st("The election didn't undo", E('document', "didn't undo", look='paper', heading='The election', lines=["didn't undo the Senate's December passage"], highlight=0), pose=[("didn't", 'point_up')], dress='desk'),
    photo('H .R. 3590 had', 'documents/s24_record_page_002.png', 'H.R. 3590: already cleared the Senate', at='3590', pan='down', credit='Congressional Record'),
    xp('This left House Democrats', 'versus', sides=[{'prop': 'megaphone', 'title': 'politically', 'at': 'politically', 'lines': [{'text': 'difficult', 'at': 'difficult', 'tone': 'red'}]}, {'prop': 'check_mark', 'title': 'procedurally', 'at': 'procedurally', 'lines': [{'text': 'simple', 'at': 'simple', 'tone': 'green'}]}]),
    xp('They could accept the', 'route', stops=[{'label': 'Senate text', 'state': 'done'}, {'label': 'House accepts', 'state': 'ahead'}, {'label': 'changed and sent back', 'sub': 'another Senate fight', 'state': 'shut', 'at': 'changed it'}], token={'from': 0}, heading='the decision'),
    xp('The text already passed', 'stack', items=[{'label': 'the December text', 'value': 4, 'show': 'before', 'at': 0.2}, {'label': 'the December text', 'value': 10, 'show': 'more valuable', 'at': 'more valuable', 'colour': '#86b894'}], heading='after the January result'),
    st('It represented a completed', E('prop', 'completed', prop='trophy', label='a completed step'), pills=[('repeat', 'the new coalition would struggle to repeat it')], dress='desk'),

    sc('That put House members', 'house', [PE(700), A('p:congressman', 1060, 'angry', -1, keys=[K('disliked', 'shrug')]), A('p:congresswoman', 1380, 'angry', -1)], [L('disliked', 'a position many disliked', 'red')]),
    ch('Their own bill had', 'timeline', events=[{'date': 'November', 'label': 'their own bill passed', 'at': 0.3}, {'date': 'December', 'label': 'the Senate version', 'at': 2.2}], start=0.2),
    xp('Accepting the Senate version', 'scale', left={'label': 'surrendering those demands', 'items': [{'prop': 'white_flag', 'at': 0.2, 'weight': 2}]}, right={'label': "reaching Obama's desk", 'at': 'desk', 'items': [{'prop': 'signature_pen', 'at': 'desk', 'weight': 3}]}),
    xp('House members now had', 'scale', left={'label': 'a specific compromise', 'items': [{'prop': 'gift_box', 'at': 0.2, 'weight': 2}]}, right={'label': 'the whole effort fails', 'at': 'fail', 'items': [{'prop': 'dynamite_stick_cartoon', 'at': 'fail', 'weight': 2}]}),
    st('Their earlier vote had', E('prop', 'position', prop='ballot_tally_board', label='a position in negotiations'), stamps=[('reduced', 'room reduced')], pose=[('reduced', 'shrug')]),

    sc('Obama continued to advocate', 'house_night', [OB(960, keys=[K('advocate', 'point')])], [L('State of the Union', 'State of the Union', caps=True)], props=[LECT], spot=('January 27', '27 Jan 2010', '4 Feb 2010'), out='whip'),
    ch('The address came after', 'timeline', events=[{'date': 'Jan 19', 'label': "Brown's victory", 'at': 0.3}, {'date': 'Jan 27', 'label': 'the address', 'at': 1.0}, {'date': 'Feb 4', 'label': 'Brown entered the Senate', 'at': 2.4}], start=0.2),
    photo("It showed that the", 'documents/s31_page_006.png', 'State of the Union, January 27, 2010', at='showed', pan='down', credit='Congressional Record', date='27 Jan 2010'),
    sc('He still needed Congress', 'house_night', [OB(960, keys=[K('needed', 'hold')])], [L('act', 'he still needed Congress to act')], props=[LECT], crowd=crowd(20, 'rows', 'cheer', reactions=[{'at': 'encourage', 'react': 'cheer'}]), date='27 Jan 2010'),
    st("It couldn't supply the", E('icons', 'missing', items=[{'prop': 'nameplate', 'label': 'the missing Senate vote', 'crossed': True}, {'prop': 'question_mark', 'label': 'what the House would accept'}]), pose=[('missing', 'shrug')], dress='desk'),
    sc('Those decisions remained with', 'polling', [A('p:congressman', 760, 'worried'), A('p:congresswoman', 1160, 'worried', -1)], [L('elections', 'their own elections lay ahead', 'red')]),

    sc('The administration also held', 'cabinet', [OB(960, keys=[K('held', 'point')]), A('p:senator', 520, 'neutral'), A('@pelosi', 1320, 'neutral', -1), A('p:congressman', 1600, 'angry', -1)], [L('Blair House', 'Blair House', caps=True)],
       spot=('February 25', '25 Feb 2010', '27 Jan 2010'), out='whip'),
    med('Obama and congressional leaders', 'video_call', people=[{'look': 'obama', 'name': 'Barack Obama'}, {'look': 'senator', 'name': 'congressional leaders'}, {'look': 'staffer_f', 'name': 'congressional leaders'}, {'look': 'businessman', 'name': 'congressional leaders'}], speaking=0),
    sc('The meeting put their', 'cabinet', [OB(960), A('p:senator', 520, 'angry', act=[('arguments', 'argue', 0)]), A('@pelosi', 1320, 'neutral', -1)], [L('common forum', 'disagreements in a common forum')], date='25 Feb 2010'),
    xp('A meeting could expose', 'versus', sides=[{'prop': 'binoculars', 'title': 'expose differences', 'at': 'expose'}, {'prop': 'debt_chain', 'title': 'produce the coalition', 'at': 'producing', 'lines': [{'text': 'not this', 'at': 'coalition', 'tone': 'red'}]}]),
    st('After the discussions, the', E('icons', 'text', items=[{'prop': 'law_book_stack', 'label': 'the text'}, {'prop': 'ballot_box', 'label': 'the votes available'}]), pose=[('text', 'count_2')]),

    two('Supporters found a route', branch_at='two pieces'),
    two('The House would accept', tok={'from': 1, 'to': 2, 'at': 'accept'}, branch_at=-5),
    two('A separate reconciliation bill', branch_at=-5, tok={'from': 0, 'to': 1, 'at': 'budget', 'line': 'branch'}),
    xp('That distinction matters. The', 'versus', sides=[{'prop': 'law_book_stack', 'title': 'the basic law', 'colour': '#d6e4f1', 'at': 'basic', 'lines': [{'text': 'the ordinary legislative route', 'at': 'ordinary'}]},
       {'prop': 'wrench', 'title': 'the corrections', 'colour': '#f6e3c8', 'at': 'corrections', 'lines': [{'text': 'a procedure with limits on debate', 'at': 'limits'}]}]),
    xp('A bill could therefore', 'rollcall', 'the Senate had completed its part', sides=['in December', ''], blocs=[{'label': '', 'count': 60, 'at': -5}, {'label': '', 'count': 40, 'side': 'other', 'colour': '#cf4a3c', 'at': -5}], need=60, needLabel='60',
       flip={'bloc': 0, 'count': 1, 'colour': '#cf4a3c', 'at': 'lost a senator', 'label': 'even after the coalition lost a senator'}, verdict={'text': 'December', 'at': 'December'}),

    st('Reconciliation had limits of', E('document', 'limits', look='paper', heading='Reconciliation', lines=['had limits of its own'], highlight=0), pose=[('limits', 'point_up')], dress='desk'),
    st('The procedure served budget', E('prop', 'budget', prop='calculator', label='budget legislation'), pose=[('budget', 'present')], dress='desk'),
    doc("The Senate's Byrd rule", 'memo', heading='The Byrd rule', lines=['objections to provisions', 'considered extraneous under its tests'], highlights=[{'line': 1, 'at': 'extraneous'}]),
    xp("Congress couldn't assume that", 'route', stops=[{'label': 'attach a policy', 'state': 'done'}, {'label': 'eligible?', 'state': 'shut', 'at': 'eligible'}], token={'from': 0, 'to': 1, 'at': 'attaching'}, heading='the corrections bill', gag=True),
    st('The route gave supporters', E('prop', 'way', prop='key', label='a way to change the agreement'), pills=[('rules', 'rules constrained which changes would survive')]),
    two('It also required House', tok={'from': 2}, branch_at=-5, last='done', accept_at=-5, heading='accept the base bill first', banner={'text': 'before the corrections had passed', 'at': 'before'}),

    st('That introduced a problem', E('word', 'trust', text='a problem of trust', sub='inside the majority', tone='red'), brows=[(0, 'worried')], dress='chalk'),
    sc('A member who accepted', 'house', [A('p:congresswoman', 960, 'worried', act=[('accepted', 'vote_cast')])], [L('law', 'would help make its provisions law'), L('later steps', 'the corrections: later steps', 'red')]),
    xp('Members had to judge', 'scale', left={'label': 'the changes they wanted', 'items': [{'prop': 'wrench', 'at': 0.2, 'weight': 2}]}, right={'label': 'the second bill', 'at': 'second bill', 'items': [{'prop': 'bill_pile', 'at': 'second bill'}]}),
    two('The process placed two', branch_at=-5, heading='two decisions, separate legal paths'),
    st('The House vote could', E('prop', 'November', prop='calendar_page', label='no longer another try at its November proposal'), pose=[('no longer', 'arms_crossed')]),

    route('The next vote was', 4, heading='the next vote was waiting'),
    st("Brown's victory had narrowed", E('prop', 'narrowed', prop='door', label='the options, narrowed'), pose=[('narrowed', 'lean_in')], dress='desk'),
    xp('Democrats could pass the', 'versus', sides=[{'prop': 'check_mark', 'title': 'pass the Senate bill', 'at': 0.1, 'lines': [{'text': 'and pursue corrections', 'at': 'corrections'}]}, {'prop': 'X_mark', 'title': 'refuse', 'at': 'refuse', 'lines': [{'text': 'the compromise', 'at': 'compromise'}]}]),
    sc('On March 21, the choice', 'capitol_dusk', [], [L('choice', 'the choice', caps=True)], spot=('March 21', '21 Mar 2010', '25 Feb 2010'), cam=0.08, out='whip'),
    sc('The president who had', 'oval_eve', [OB(960, 'worried', keys=[K('answer', 'hips')])], [L('different political climate', 'a different political climate'), L('answer', 'his answer', 'red')], date='21 Mar 2010'),
    xp('from a chamber divided', 'rollcall', 'a chamber divided', counters=False, blocs=[{'label': '', 'count': 253, 'at': 0.2}, {'label': '', 'count': 178, 'side': 'no', 'at': 0.2}],
       flip={'bloc': 0, 'count': 34, 'colour': '#8fb4dd', 'at': 'divided within', 'label': 'divided within his own party'}, date='21 Mar 2010'),
]
