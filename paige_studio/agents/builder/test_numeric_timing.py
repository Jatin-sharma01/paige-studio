import copy
from numeric_timing import retime_numeric_reveals

scene = {'id': 's001', 'start': 10, 'end': 20, 'layout': 'host', 'screen': [{'layer': 'stats', 'at': .2, 'items': [{'value': '32 million', 'label': 'unchanged'}], 'times': [0]}]}
words = [{'word': 'thirty-two', 'start': 14, 'end': 14.5}, {'word': 'million', 'start': 14.6, 'end': 15}]
original = copy.deepcopy(scene)
out, changed, missing = retime_numeric_reveals([scene], words)
assert scene == original and len(changed) == 1 and not missing
assert out[0]['screen'][0]['times'] == [3.8]
assert out[0]['screen'][0]['items'] == scene['screen'][0]['items']
assert (out[0]['start'], out[0]['end']) == (10, 20)
assert retime_numeric_reveals(out, words)[0] == out
outside = [{**word, 'start': word['start']+10, 'end': word['end']+10} for word in words]
assert retime_numeric_reveals([scene], outside)[0] == [scene]
assert retime_numeric_reveals([scene], outside)[2]
ambiguous = words + [{'word': '32', 'start': 17, 'end': 17.5}]
assert retime_numeric_reveals([scene], ambiguous)[0] == [scene]
counter = {'id': 'c', 'start': 0, 'end': 10, 'layout': 'host', 'screen': [{'layer': 'chart', 'chart': 'counter', 'at': .2, 'to': 32, 'dur': 1.6}], 'sfx': [{'file': 'assets/sfx/roll.wav', 'at': .2, 'volume': .1}]}
new = retime_numeric_reveals([counter], [{'word': '32', 'start': 4, 'end': 4.2}])[0][0]
assert new['screen'][0]['at'] == 4 and new['sfx'][0]['at'] == 4
late = retime_numeric_reveals([counter], [{'word': '32', 'start': 9, 'end': 9.2}])
assert late[0] == [counter] and late[2]
comparison = {'id': 'range', 'start': 0, 'end': 10, 'screen': [{'layer': 'stats', 'at': .2, 'items': [{'value': '1.6', 'label': 'to3.3 million jobs'}], 'times': [0]}]}
comparison['screen'][0]['items'][0]['label'] = 'to 3.3 million jobs'
range_out = retime_numeric_reveals([comparison], [{'word': '1.6', 'start': 4, 'end': 4.3}, {'word': '3.3', 'start': 6, 'end': 6.3}])[0][0]
assert range_out['screen'][0]['times'] == [5.8]
print('Numeric reveal exact-match, immutable-value/boundary, ambiguity, hold, SFX and idempotence tests passed.')
