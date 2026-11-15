from dsl import *

OB = lambda x=960, face='neutral', **k: A('obama', x, face, **k)
LECT = {'prop': 'lectern_with_mics', 'x': 960, 'y': 900, 'front': True}
WI = lambda x=420, face='angry', **k: A('@wilson', x, face, **k)

SHOTS = [
    chap('On September 9, Obama addressed', 4, 'Two words inside the House'),
    sc('a joint session of', 'house_night', [OB(960, keys=[K('laid out', 'point')])], [L('reform', 'the reform he wanted lawmakers to pass')], props=[LECT], spot=('joint session', '9 Sep 2009', 'Sep 2009'), push=1.06),
    sc('During a statement about', 'house_night', [OB(1100, keys=[K('interrupted', None, 'shocked')]), WI(act=[('interrupted', 'shout')])], [L('interrupted', 'interrupted him', 'red')], props=[dict(LECT, x=1100)],
       focus={'at': 'Joe Wilson', 'actor': 1, 'label': 'Joe Wilson'}, date='9 Sep 2009'),
    sc('You lie!', 'house_night', [OB(1100, 'shocked'), WI(keys=[K('lie', 'point')])], says=[{'at': 'You', 'actor': 1, 'text': '"You lie!"'}], props=[dict(LECT, x=1100)], date='9 Sep 2009', push=1.12, gag=True),
    sc('Obama answered and continued.', 'house_night', [OB(1100, 'neutral', keys=[K('continued', 'point')]), WI(face='angry')], [L('continued', 'answered and continued')], props=[dict(LECT, x=1100)], date='9 Sep 2009'),
    txt('Two words from the', 'quote', text='"You lie!"', author='Joe Wilson', role='Republican, South Carolina', look='businessman', at=0.2),
    xp('The setting gave the', 'versus', sides=[{'prop': 'tv_camera', 'title': 'a national audience', 'at': 'national audience'}, {'prop': 'microphone_stand', 'title': 'a district meeting', 'at': 'district meeting'}]),

    st('Obama had been describing', E('word', 'eligibility', text='eligibility', sub='under the proposal'), pose=[('eligibility', 'present')]),
    xp('The distinction Sanction mattered', 'versus', sides=[{'prop': 'umbrella', 'title': 'expanding insurance', 'at': 'expanding'}, {'prop': 'banknote_stack', 'title': 'federal help', 'at': 'federal help', 'lines': [{'text': 'separate rules', 'at': 'separate rules'}]}]),
    doc('Section 246 of the', 'bill', heading='H.R. 3200, Sec. 246', lines=['no federal affordability payments', "for people who weren't lawfully present"], highlights=[{'line': 0, 'at': 'excluded'}, {'line': 1, 'at': 'lawfully'}]),
    st('That provision supplies a', E('prop', 'check', prop='check_mark', label='a concrete check on one part'), pose=[('concrete', 'point')], dress='desk'),
    st("It doesn't settle every", E('icons', 'enforcement', items=[{'prop': 'police_badge', 'label': 'every enforcement question', 'crossed': True}, {'prop': 'server_rack', 'label': 'an operating program', 'crossed': True}]), pose=[('settle', 'shrug')]),
    sc("The president's statement concerned", 'house_night', [OB(960, keys=[K('cover', 'hold')])], [L('cover', 'what his reform would cover'), L('finish', 'Congress still had to finish', 'red')], props=[LECT]),

    xp('The interruption also shifted', 'beam', items=[{'label': 'the reform', 'prop': 'law_book_stack', 'at': 0.1}, {'label': 'the conduct of a member', 'look': 'standin:wilson', 'at': 0.1}], moves=[{'at': 0.1, 'to': 0}, {'at': 'shifted', 'to': 1}]),
    sc('Wilson apologized to the', 'capitol_dusk', [WI(960, 'sad', keys=[K('apologized', 'heart')])], [L('apologized', 'apologized to the president')], date='9 Sep 2009'),
    sc('A further dispute developed', 'house', [A('p:congressman', 640, 'angry', act=[('dispute', 'argue', 1)]), A('p:congresswoman', 1040, 'angry', -1)], [L('apology', 'an apology on the House floor?')]),
    xp('On September 15, members', 'rollcall', 'resolution of disapproval', spot=('September 15', '15 Sep 2009', '9 Sep 2009'),
       blocs=[{'label': 'yes', 'count': 240, 'at': '240'}, {'label': 'present', 'count': 5, 'side': 'other', 'at': 'five'}, {'label': 'no', 'count': 179, 'side': 'no', 'at': '179'}], verdict={'text': 'passed', 'at': 'five+0.8'}),
    xp('Seven Republicans supported the', 'versus', sides=[{'look': 'pack:congressman', 'title': '7 Republicans', 'colour': '#f1d5cf', 'at': 0.1, 'lines': [{'text': 'supported the resolution', 'at': 'supported'}]},
       {'look': 'pack:congresswoman', 'title': '12 Democrats', 'colour': '#d6e4f1', 'at': 'Twelve', 'lines': [{'text': 'voted against it', 'at': 'against'}]}], date='15 Sep 2009'),
    st('The chamber could divide', E('document', 'divide', look='paper', heading='The chamber', lines=['divide heavily along party lines'], highlight=0), pose=[('crossed', 'point_right')], dress='desk'),

    xp('That roll call answered', 'scale', left={'label': 'how a colleague behaved', 'items': [{'look': 'standin:wilson', 'at': 0.2}]}, right={'label': 'the health care bill', 'at': 'bill', 'items': [{'prop': 'law_book_stack', 'at': 'bill', 'weight': 4}]}),
    sc('Members voted on how', 'house', [A('p:congressman', 700, 'neutral', act=[('voted', 'vote_cast')]), A('p:congresswoman', 1200, 'neutral', -1)], [L('behaved', 'how a colleague had behaved')], date='15 Sep 2009'),
    xp('It was possible to', 'versus', sides=[{'prop': 'X_mark', 'title': "oppose Obama's proposal", 'at': 'oppose'}, {'prop': 'gavel', 'title': "disapprove of Wilson", 'at': 'disapprove'}]),
    st("A vote about the", E('prop', 'standards', prop='oath_book', label="the House's standards"), pills=[('agreement', "didn't require agreement with the president's policy")], dress='desk'),
    st('The distinction kept the', E('compare', 0.2, panels=[{'title': 'the substance of reform', 'lines': [], 'colour': '#2f7bb9'}, {'title': 'how Congress conducted its proceedings', 'lines': [], 'colour': '#6b3fa0'}]), pose=[('separate', 'count_2')]),
    sc('The country would continue', 'diner', [A('p:voter_old', 660, 'angry', act=[('debating', 'argue', 1)]), A('p:voter_young', 1060, 'angry', -1)], [L('both', 'debating both')]),
    st('Passing the disapproval resolution', E('document', 0.2, look='paper', heading='the health bill', lines=['every unresolved provision:', 'still in place'], highlight=1), pose=[('left', 'shrug')]),

    sc("Obama's address had contained", 'house_night', [OB(960, keys=[K('commitments', 'hold')])], [L('commitments', 'commitments that would need scrutiny')], props=[LECT], date='9 Sep 2009'),
    txt('He said his plan', 'list', title='He said', items=['his plan would avoid increasing the deficit', 'reassurance about existing coverage'], ticks=[], at='plan'),
    xp('Each promise gave supporters', 'versus', sides=[{'look': 'pack:activist', 'title': 'supporters', 'at': 'supporters', 'lines': [{'text': 'language to defend', 'at': 'defend'}]}, {'look': 'pack:protester', 'title': 'opponents', 'at': 'opponents', 'lines': [{'text': 'language to test', 'at': 'test'}]}]),
    st("The speech couldn't make", E('prop', 'financing', prop='calculator', label='the financing'), stamps=[('declaration', 'not by declaration')], pose=[('declaration', 'arms_crossed')]),
    ch('Its commitments had to', 'steps', nodes=[{'id': 'a', 'label': 'the speech', 'prop': 'microphone_stand', 'at': 0.2}, {'id': 'b', 'label': 'the legislative text', 'prop': 'law_book_stack', 'at': 1.4}, {'id': 'c', 'label': 'implementation', 'prop': 'wrench', 'at': 2.8}], start=0.2),
    sc('A president could define', 'oval', [OB(960, 'worried', keys=[K('hard question', 'shrug')])], [L('define', 'what he wanted Congress to accomplish'), L('hard question', 'would the law fulfill that promise?', 'red')]),

    sc('Three days after the', 'march', crowd=crowd(80, 'march', 'angry', signs=[{'symbol': 'X', 'share': 0.25}, {'symbol': 'dollar', 'share': 0.2}], flags=[{'country': 'US', 'share': 0.15}]),
       labels=[L('thousands', 'thousands of protesters', caps=True)], spot=('September 12', '12 Sep 2009', '15 Sep 2009'), out='whip'),
    photo('Photographs from the event', 'images/washington_taxpayer_march_2009.jpg', 'Washington, September 12, 2009', at='Photographs', pan='left', credit='photograph of the march'),
    sc('The demonstrators challenged the', 'march', crowd=crowd(70, 'blob', 'angry', signs=[{'symbol': 'fist', 'share': 0.3}]), labels=[L('challenged', 'challenged the administration', 'red')], date='12 Sep 2009'),
    mp('The march brought the', [-96, 38], 50, to=([-80, 39], 18), routes=[{'at': 0.3, 'dur': 1.5, 'points': [[-112, 34], [-95, 37], [-77.04, 38.9]], 'arrow': True, 'colour': '#c8372b'}, {'at': 0.6, 'dur': 1.5, 'points': [[-88, 44], [-82, 41], [-77.04, 38.9]], 'arrow': True, 'colour': '#c8372b'}],
       pins=[{'at': 'capital', 'place': [-77.04, 38.9], 'label': 'into the capital itself', 'side': 'left'}]),
    st('Its visible size demonstrated', E('word', 'participation', text='participation'), pose=[('participation', 'present')], dress='screen'),
    st("It couldn't determine how", E('icons', 'vote', items=[{'prop': 'ballot_box', 'label': 'how every American would vote', 'crossed': True}, {'prop': 'question_mark', 'label': "every participant's reason", 'crossed': True}]), pills=[('evidence', 'that needs evidence beyond the photographs')]),

    sc('The march still posed', 'capitol', [A('p:congressman', 760, 'worried'), A('p:congresswoman', 1160, 'worried', -1)], [L('practical problem', 'a practical problem for legislators')]),
    ch('It gave the opposition', 'timeline', events=[{'date': 'Sep 9', 'label': "the president's address", 'at': 0.3}, {'date': 'Sep 12', 'label': 'the march', 'at': 1.2}, {'date': '', 'label': 'the votes Congress had yet to take', 'at': 3.0}], start=0.2),
    xp('Members now had to', 'scale', left={'label': 'an organized challenge', 'items': [{'look': 'pack:protester', 'at': 0.2}, {'look': 'pack:activist', 'at': 0.5}]}, right={'label': 'reasons they supported reform', 'at': 'reasons', 'items': [{'prop': 'hearts', 'at': 'reasons', 'weight': 2}]}),
    xp('A person could believe', 'versus', sides=[{'look': 'pack:teacher', 'title': 'one person', 'at': 0.1, 'lines': [{'text': 'the uninsured needed help', 'at': 'uninsured'}, {'text': 'worried about this bill', 'at': 'worry', 'tone': 'red'}]},
       {'look': 'pack:farmer', 'title': 'another', 'at': 'Another', 'lines': [{'text': "opposed government's proposed role", 'at': 'role', 'tone': 'red'}]}]),
    xp('The legislation would collect', 'rollcall', "each member's name attached", counters=False, blocs=[{'label': '', 'count': 435, 'side': 'other', 'colour': '#b9ab8c', 'at': 'single'}]),

    route('The next vote was', 1, heading='the next vote was waiting'),
    st("The summer hadn't ended", E('prop', 'summer', prop='umbrella', label="the summer hadn't ended the effort"), pills=[('finished agreement', 'no finished agreement yet')], dress='desk'),
    xp('Congress would test the', 'versus', sides=[{'prop': 'law_book_stack', 'title': 'one bill', 'at': 0.1}, {'prop': 'bill_pile', 'title': 'another', 'at': 'differed', 'lines': [{'text': 'bills that differed', 'at': 'differed'}]}]),
    xp('A Republican senator would', 'versus', sides=[{'look': 'pack:senator', 'title': 'a Republican senator', 'colour': '#f1d5cf', 'at': 0.1, 'lines': [{'text': "one committee's proposal", 'at': "committee's"}]},
       {'look': 'pack:congressman', 'title': 'a Republican House member', 'colour': '#f1d5cf', 'at': 'House member', 'lines': [{'text': 'a different bill', 'at': 'different bill'}]}]),
    xp('Those votes would show', 'route', stops=[{'label': 'party lines', 'state': 'done'}, {'label': 'openings', 'state': 'ahead', 'at': 'openings'}, {'label': 'the final stages', 'state': 'shut', 'at': 'much harder'}], token={'from': 0, 'to': 1, 'at': 'openings'},
       banner={'text': 'much harder', 'at': 'much harder'}),
]
