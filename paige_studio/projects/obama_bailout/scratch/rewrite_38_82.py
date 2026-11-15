# Owner review 15 Nov 2026 (second): rewrite of shots 38 to 82 of beats.json by hand.
# Rules applied: no plain box room, nobody sits without a seat, no voter looks, no hand text positions,
# at most 2 or 3 pieces of lettering a shot, date spotlight on each date change, focus on a named person,
# explainer shots where a character scene adds nothing. Lettering is the script's own words.
# Run from paige_studio:  python projects/obama_bailout/scratch/rewrite_38_82.py   (keeps a backup next to it)
import json, shutil, sys
from pathlib import Path

P = Path(__file__).resolve().parents[1]
sheet = json.loads((P / 'beats.json').read_text(encoding='utf-8'))
shots = sheet['shots']
old = {n: shots[n - 1] for n in range(38, 83)}
assert old[38]['from'] == 'The crowds' and old[82].get('says'), 'sheet is not the 15 Nov version; stop'
shutil.copy(P / 'beats.json', P / 'scratch' / 'beats_before_38_82_rewrite.json')

S = sheet['sets']
S['stadium_stage'] = {'kind': 'rally', 'view': 'stadium'}
S['trinity'] = {'kind': 'church_sanctuary', 'light': 'day'}
S['hotel'] = {'kind': 'hotel_room', 'light': 'night'}
S['fundraiser'] = {'kind': 'reception_room', 'light': 'evening'}
S['ncc_speech'] = {'kind': 'speech_hall', 'light': 'day'}
S['tv_home'] = {'kind': 'living_room_tv', 'light': 'evening'}

WRIGHT = dict(old[47]['actors'][0])  # same stand-in look as before, until a Wright look is drawn
for k in ('x', 'keys', 'actions', 'pose', 'face', 'facing', 'sit', 'at'):
    WRIGHT.pop(k, None)
MICHELLE = {'look': 'pack:first_lady_or_spouse'}


def clean(shot):
    """Old shot kept: drop hand positions so the engine places the lettering, keep at most 3 labels."""
    s = json.loads(json.dumps(shot))
    for key in ('labels', 'pills', 'stamps'):
        for item in s.get(key, []):
            if 'place' not in item:
                item.pop('x', None), item.pop('y', None)
    if s.get('template') == 'scene' and len(s.get('labels', [])) > 3:
        s['labels'] = s['labels'][:3]
    return s


new = [
    # 38 the crowds: a stage and a podium, Obama on it
    {'from': 'The crowds', 'template': 'scene', 'set': 'stadium_stage',
     'actors': [{'look': 'obama', 'x': 960, 'keys': [{'at': '@tens', 'pose': 'wave', 'face': 'happy'}]}],
     'props': [{'prop': 'lectern_with_mics', 'x': 960, 'y': 900, 'front': True}],
     'labels': [{'at': '@hundreds', 'text': 'hundreds'},
                {'at': '@tens of thousands', 'text': 'tens of thousands', 'caps': True}]},
    # 39 red America and blue America, side by side
    {'from': 'His message was', 'template': 'studio',
     'exhibits': [{'kind': 'compare', 'at': '@red', 'panels': [
         {'title': 'red America', 'lines': [], 'colour': '#c8372b'},
         {'title': 'blue America', 'lines': [], 'colour': '#2f7bb9'}]}],
     'pills': [{'text': 'His message was simple', 'at': '@simple'}],
     'poses': [{'at': '@told', 'pose': 'present'}]},
    # 40 who made the illusion
    {'from': 'were an illusion', 'template': 'studio',
     'exhibits': [{'kind': 'icons', 'at': '@illusion', 'items': [
         {'prop': 'briefcase', 'label': 'Washington consultants'},
         {'prop': 'tv_news', 'label': 'cable news networks'}]}],
     'stamps': [{'text': 'an illusion', 'at': '@illusion'}],
     'poses': [{'at': '@Washington', 'pose': 'point'}]},
    # 41 the date changes: spotlight on the date tag, the tape on screen from the start
    {'from': 'Then, in March', 'template': 'studio', 'spotlight': {'at': '@March', 'to': 'Mar 2008'},
     'exhibits': [{'kind': 'tv', 'caption': 'a videotape', 'tone': 'red', 'at': '@Then'}],
     'brows': [{'at': '@ran straight', 'brows': 'worried'}],
     'poses': [{'at': '@ran straight', 'pose': 'step_back'}]},
    # 42 where: a map instead of two strangers on a sofa
    {'from': 'ABC News broadcast', 'template': 'map', 'terrain': 'us', 'host': True, 'date': 'Mar 2008',
     'view': {'from': {'center': [-93, 40], 'width': 40}, 'to': {'center': [-87.63, 41.75], 'width': 14}},
     'pins': [{'at': '@Trinity', 'place': [-87.63, 41.72], 'label': 'Trinity United Church of Christ', 'side': 'right'}],
     'labels': [{'at': '@ABC', 'place': [-87.6, 44.6], 'text': 'ABC News: sermon clips'},
                {'at': "@Chicago's", 'place': [-87.6, 39.6], 'text': "Chicago's South Side", 'tone': 'yellow'}]},
    # 43 one figure
    {'from': 'Obama had belonged', 'template': 'studio',
     'exhibits': [{'kind': 'count', 'value': 20, 'label': 'years in the church', 'at': '@Obama'}]},
    # 44 + 45 the pastor, singled out with the focus; one shot, the baptism joins it
    {'from': 'Its pastor, Reverend', 'template': 'scene', 'set': 'trinity',
     'actors': [{**WRIGHT, 'at': 'mark:pulpit', 'facing': -1},
                {'look': 'obama', 'x': 620, 'face': 'happy'},
                {**MICHELLE, 'x': 860, 'face': 'happy'}],
     'focus': {'at': '@Reverend', 'actor': 0, 'label': 'Reverend Jeremiah Wright', 'until': '@married'},
     'labels': [{'at': '@married', 'text': 'married Barack and Michelle Obama in 1992'},
                {'at': '@baptized', 'text': 'baptized their daughters', 'tone': 'yellow'}],
     'note': 'Wright has no engine look or picture yet: plain stand-in with his name, same look in every shot.'},
    # 46 the book, on screen from the first word
    {'from': 'The title of', 'template': 'studio',
     'exhibits': [{'kind': 'prop', 'prop': 'book', 'label': 'The Audacity of Hope', 'at': '@The'}],
     'pills': [{'text': 'a sermon Wright delivered in 1990', 'at': '@a sermon'}],
     'poses': [{'at': '@title', 'pose': 'point'}]},
    # 47 the clips: Wright at the pulpit, in the drawn church
    {'from': 'In the broadcast', 'template': 'scene', 'set': 'trinity', 'push': 1.1,
     'actors': [{**WRIGHT, 'at': 'mark:pulpit', 'facing': -1, 'keys': [{'at': '@stood', 'pose': 'point'}]}],
     'labels': [{'at': '@broadcast', 'text': 'the broadcast clips'},
                {'at': '@colorful', 'text': 'colorful robes', 'tone': 'yellow'}],
     'note': 'Wright should wear colourful robes; no robed look exists yet.'},
    # 48, 49, 50 what he said: explainer shots, each claim marked as his words
    {'from': 'He told his', 'template': 'studio',
     'exhibits': [{'kind': 'word', 'text': 'manufactured the HIV virus', 'sub': 'He told his congregation', 'tone': 'red', 'at': '@He'}],
     'brows': [{'at': '@manufactured', 'brows': 'worried'}],
     'note': "Script [S5]: Wright's claim, shown as what he told his congregation; never as a fact about HIV."},
    {'from': 'He said American', 'template': 'studio',
     'exhibits': [{'kind': 'word', 'text': 'the September 11 attacks', 'sub': 'He said American foreign policy had brought on', 'tone': 'red', 'at': '@He'}],
     'poses': [{'at': '@brought', 'pose': 'step_back'}],
     'note': "Script [S5]: Wright's claim, shown as what he said; never as a fact about September 11."},
    {'from': 'Then he shouted', 'template': 'studio',
     'exhibits': [{'kind': 'tv', 'caption': '"God damn America"', 'label': 'cable news, on loop', 'tone': 'red', 'at': '@Then'}],
     'pills': [{'text': '"for treating our citizens as less than human"', 'at': '@for treating'}],
     'note': 'Script [S5]: quotation attributed to Wright.'},
    clean(old[51]), clean(old[52]), clean(old[53]), clean(old[54]),
    # 55 picture and one line under it
    {'from': 'For four years', 'template': 'studio',
     'exhibits': [dict(old[55]['exhibits'][0], at='@For')],
     'pills': [{'text': "heal the country's racial wounds", 'at': '@heal'}],
     'poses': [{'at': '@man', 'pose': 'point'}]},
    # 56 the televisions: the room and its TV, nobody on the sofa
    {'from': 'Now millions of', 'template': 'scene', 'set': 'tv_home',
     'labels': [{'at': '@millions', 'text': 'millions of voters', 'caps': True},
                {'at': '@televisions', 'text': 'on their televisions', 'tone': 'yellow'}]},
    # 57 advisers: campaign headquarters, three pieces of lettering at most
    {'from': 'Advisers urged Obama', 'template': 'scene', 'set': 'hq_march',
     'actors': [{'look': 'obama', 'x': 1380, 'facing': -1, 'face': 'neutral', 'actions': [{'at': '@refused', 'do': 'shake_head'}]},
                {'look': 'staffer', 'x': 580, 'face': 'worried', 'keys': [{'at': '@urged', 'pose': 'point'}]},
                {'look': 'staffer_f', 'x': 840, 'face': 'worried', 'keys': [{'at': '@fire', 'pose': 'point'}]}],
     'labels': [{'at': '@dry statement', 'text': 'a dry statement'},
                {'at': '@fire the pastor', 'text': 'fire the pastor', 'tone': 'red'},
                {'at': '@avoid television', 'text': 'avoid television cameras'}],
     'stamps': [{'text': 'refused', 'at': '@refused'}]},
    clean(old[58]), clean(old[59]),
    # 60 the hotel room: a real desk and chair
    {'from': 'and worked on', 'template': 'scene', 'set': 'hotel',
     'actors': [{'look': 'obama', 'at': 'mark:desk', 'sit': True, 'face': 'neutral', 'keys': [{'at': '@draft', 'pose': 'hold'}]}],
     'holds': [{'prop': 'letter', 'actor': 0, 'at': '@draft'}],
     'labels': [{'at': '@draft', 'text': 'the draft'},
                {'at': '@late', 'text': 'late into the night', 'tone': 'yellow'}]},
    # 61 the date changes again: the picture, with the spotlight on the date
    dict({k: v for k, v in old[61].items() if k != 'date'}, spotlight={'at': '@March 18', 'to': '18 Mar 2008', 'from': 'Mar 2008'}),
    clean(old[62]), clean(old[63]), clean(old[64]),
    # 65 the long phrase now wraps; one pill
    {'from': 'Then he did', 'template': 'studio',
     'exhibits': [{'kind': 'word', 'text': 'validated the grievances of both sides', 'tone': 'blue', 'at': '@validated'}],
     'pills': [{'text': 'political consultants warn against', 'at': '@political consultants'}],
     'poses': [{'at': '@both sides', 'pose': 'present'}]},
    clean(old[66]), clean(old[67]), clean(old[68]), clean(old[69]), clean(old[70]), clean(old[71]),
    # 72 a new date: spotlight
    dict({k: v for k, v in clean(old[72]).items() if k != 'date'}, spotlight={'at': '@April 28', 'to': '28 Apr 2008', 'from': '18 Mar 2008'},
         labels=[{'at': '@fury', 'place': [-77, 41.6], 'text': 'returned with fury', 'tone': 'red'}]),
    clean(old[73]), clean(old[74]),
    # 75 the break with Wright: explainer, no second look-alike press room
    {'from': 'Obama held an', 'template': 'studio', 'date': '29 Apr 2008',
     'exhibits': [{'kind': 'word', 'text': 'severing his ties with Wright', 'sub': 'an emergency press conference', 'tone': 'red', 'at': '@Obama'}],
     'pills': [{'text': "outrage at his former pastor's remarks", 'at': '@outrage'}],
     'brows': [{'at': '@outrage', 'brows': 'angry'}],
     'poses': [{'at': '@severing', 'pose': 'present'}]},
    clean(old[76]), clean(old[77]),
    clean(old[78]), clean(old[79]), clean(old[80]), clean(old[81]), clean(old[82]),
]

# '29 Apr 2008' is "the next morning" after April 28 in the script; keep only if the owner accepts a derived date
new_75 = next(s for s in new if s.get('from') == 'Obama held an')
new_75.pop('date')

shots[37:82] = new
(P / 'beats.json').write_text(json.dumps(sheet, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'shots 38 to 82 replaced by {len(new)} shots; sheet now has {len(shots)} shots')
