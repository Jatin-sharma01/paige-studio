from asset_intent import declared_background
assert declared_background(['missing'], {'missing': {'status': 'open'}}, {'missing': 'placeholder_r1.png', 'unrelated': 'candidate_portrait.jpg'}) is None
assert declared_background(['correct'], {'correct': {'status': 'downloaded', 'file': 'assets/images/evidence.jpg'}}, {}) == 'evidence.jpg'
assert declared_background([], {}, {'other': 'unrelated.jpg'}) is None
assert declared_background(['source'], {}, {'source': 'actual_page.png'}) == 'actual_page.png'
assert declared_background(['source'], {}, {'source': 'placeholder_r004.png'}) is None
from scenekit import Video
v = object.__new__(Video)
v.fit = lambda file, _size: f'assets/fit/{file}'
state = {'bg': 'selected.jpg'}
assert v.bg(state)['image'] == 'assets/fit/selected.jpg'
v.bg({'bg': 'another.jpg'})
assert v.bg(state)['image'] == v.bg(state)['image'] == 'assets/fit/selected.jpg'
assert v.bg({'bg': None}) is None
print('Beat-specific availability, no unrelated fallback and explicit-background stability tests passed.')
