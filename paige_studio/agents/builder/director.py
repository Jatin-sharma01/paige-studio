"""The director: an editing pass over a finished scene list, so a whole video gets varied editing without hand-picking it.

    python agents/builder/director.py <project>            what it would do (changes nothing)
    python agents/builder/director.py <project> --apply    write it to scenes.json

or `v.write(direct=True)` at the end of a plan_scenes.py, which keeps it through every rebuild.

It only fills in what the plan left unset, so anything chosen by hand stays:
- kinetic scenes get a page style (never the same one twice running) and their emphasis words: figures, years, then names,
  then the longest word. The owner's rule on numbers stands: it never adds a figure, only marks words already typed.
- transitions: a fixed budget per kind, chosen by what comes next, so no one move runs twice in a row.
- host boards with a lot to read go big, so the text is about 30% larger on a phone.
- a board that follows a host scene arrives on its own (drop, rise, slide, swing) while Paige stays put.
Everything is a pure function of the scene list: the same plan always gets the same edit.
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[0] / 'shared'))
import assets_index  # noqa: E402

# boards with enough on them to want the extra size
DENSE = {'cash', 'receipt', 'stats', 'list', 'flow', 'trend', 'versus', 'timeline', 'people', 'paycheck', 'units', 'scale', 'spread', 'flap', 'myth',
         'bubble', 'ticker', 'domino', 'gauge', 'iceberg', 'race', 'stairs', 'board', 'pile', 'jenga', 'nest', 'donut', 'funnel', 'loop', 'burn', 'flip', 'alerts', 'tug', 'scorecard'}
STOP = set('that this with from they them their have were been will would could should about after before which where there because while these those than then into over under when what your just only also more most very much many such some'.split())
KINETIC_ORDER = ['marker', 'over', 'notebook', 'strips', 'chalk', 'marker', 'over', 'paper']
BOX_ORDER = ['drop', 'slide', 'rise', 'swing']
TO_PICTURE = ['flash', 'whip', 'zoom', 'film', 'wipe', 'bucket']
TO_WORDS = ['tear', 'cut', 'cut', 'shutter', 'cut', 'cut', 'pixel', 'cut']
TO_BOARD = ['whip', 'paint', 'slam', 'zoom', 'scribble', 'wipe']
PAIGE_EVERY = 4  # one kinetic scene in this many gets Paige beside the words
POP_POSES = ['point', 'explain', 'gesture', 'count', 'open']
LOUD = {'wipe', 'whip', 'zoom', 'flash', 'push', 'slam', 'film', 'tear', 'pixel', 'glitch', 'paint', 'bucket', 'shutter', 'scribble', 'doors'}
LOUD_GAP = 14  # at least this many scenes between two loud transitions (owner, 7 Nov 2026: only where required)
LEADS_COLOUR ={'paint', 'bucket', 'shutter', 'pixel', 'scribble', 'doors'}  # the drawn transitions with a colour leading them
LEAD_COLOURS = ['accent', '#1f4e8c', '#e8a917', '#2a7a4b', '#6a3d9a']  # the first is the theme's; Paige's coat and scarf are in the rest
SERIOUS = re.compile(r'\b(slave|slavery|enslaved|massacre|famine|genocide|killed|deaths?|died|war dead|murder|rape|torture)\b', re.I)


def _plain(w):
    return re.sub(r'[^\w$%.,-]', '', w).strip('.,-')


def pick_emphasis(text, limit=2):
    """The words worth marking: figures first, then names in mid sentence, then the longest ordinary word."""
    words = text.split()
    figures = [w for w in words if re.search(r'\d', w)]
    if figures:
        return [_plain(w) for w in figures[:limit]]
    names = [w for i, w in enumerate(words) if i and re.match(r"^[A-Z][a-z]{2,}", w) and w.lower().strip('.,;:') not in STOP]
    if names:
        return [_plain(w) for w in names[:limit]]
    plain = [w for w in words if len(_plain(w)) >= 5 and _plain(w).lower() not in STOP]
    return [_plain(max(plain, key=lambda w: len(_plain(w))))] if plain else []


def _picture_of(scene):
    """The picture a scene shows or stands on, so words that follow can sit on it."""
    if scene.get('background', {}).get('image'):
        return scene['background']['image']
    for l in (scene.get('layers') or []) + (scene.get('screen') or []):
        if l.get('layer') == 'image' and l.get('file'):
            return l['file']
    return None


def _is_serious(scene):
    return bool(SERIOUS.search(scene.get('note') or '') or SERIOUS.search(scene.get('text') or ''))


def _figure_tail(text):
    """The words at the end of a line that hold its figure ('$35 ,000', '478,000.'), or nothing if it does not end on one.
    A hit shows the other words first and these last, so it only reads right when the figure really does come last."""
    tail = []
    for w in reversed(text.split()):
        if not re.search(r'\d', w):
            break
        tail.insert(0, _plain(w))
    return tail


def direct(scenes, serious=(), kinetic_styles=None, kinetic_plain=False, carry_background=False, original_host=False):
    """Fills in the edit. serious = ids of scenes in a ('mood', 'serious') passage, which keep the calm styles and fades.
    Returns (scenes, what it did as a dict of counts)."""
    done = {}
    order = list(kinetic_styles) if kinetic_styles else KINETIC_ORDER

    def count(k):
        done[k] = done.get(k, 0) + 1

    # the plain chapter cards become the animated opener, with dots showing how far through the video we are
    cards = [l for s in scenes if s.get('template') == 'full-chapter-card' for l in s.get('layers', [])[:1] if l.get('layer') == 'card' and str(l.get('text', '')).startswith('Chapter ')]
    for l in cards:
        n, title = l['text'].split()[-1], l.get('sub', '')
        if n.isdigit() and title:
            for k in ('text', 'sub', 'size'):
                l.pop(k, None)
            l.update({'layer': 'chapter', 'n': int(n), 'title': title, 'total': len(cards)})
            count('chapter openers')
    kin = box = pic = word = board = colour = kin_seen = 0
    # Repetition needs an authored edit; do not hide it by adding a legacy actor.
    last_style = None
    last_picture = None
    last_tr = None
    soft = [0]
    last_loud_index = -LOUD_GAP
    for i, s in enumerate(scenes):
        prev = scenes[i - 1] if i else None
        grave = s.get('id') in serious or _is_serious(s)
        # Carry only immediately adjacent context, and only if the caller opts in.
        # An old chapter photo is not evidence for every later typed sentence.
        last_picture = _picture_of(prev) if carry_background and prev and prev.get('layout') != 'kinetic' and prev.get('template') != 'full-chapter-card' else None
        kind = s.get('layout')
        layers = (s.get('screen') or []) + (s.get('layers') or [])
        first = layers[0].get('layer') if layers else None
        if kind == 'kinetic':
            if kinetic_styles and s.get('style') not in kinetic_styles:
                s.pop('style', None)  # the project allows only these page styles (owner, 8 Nov 2026: the white words over a picture; no brown pages)
            if not s.get('emphasis'):
                em = pick_emphasis(s.get('text', ''))
                if em:
                    s['emphasis'] = em
                    count('emphasis words')
            if not s.get('style'):
                words = len(s.get('text', '').split())
                tail = _figure_tail(s.get('text', ''))
                if grave:
                    style = ('paper' if last_style != 'paper' else 'over') if not kinetic_styles else order[0]
                elif tail and words <= 9 and last_style != 'hit':
                    style = 'hit'
                    s['emphasis'] = tail
                else:
                    style = order[kin % len(order)]
                    kin += 1
                    if style == last_style and len(order) > 1:
                        style = order[kin % len(order)]
                        kin += 1
                if style in ('over', 'strips', 'hit'):
                    if last_picture and not kinetic_plain:
                        s['background'] = {'image': last_picture, 'blur': 4 if style == 'over' else 10, 'dim': {'over': 0.25, 'strips': 0.5, 'hit': 0.62}[style]}
                    elif style == 'over' and not kinetic_styles:
                        style = 'marker'
                s['style'] = style
                count(f'kinetic {style}')
            if s.get('style') == 'hit' and not s.get('background') and last_picture and not kinetic_plain:
                s['background'] = {'image': last_picture, 'blur': 10, 'dim': 0.62}  # a hit stands on the picture just seen, never on a bare page
            last_style = s.get('style')
            # every so often Paige pops up beside the words, so the host is not gone for a minute at a time
            if s.get('style') in ('marker', 'paper', 'notebook') and not s.get('host') and not grave:
                kin_seen += 1
                if kin_seen % PAIGE_EVERY == 0 and s['end'] - s['start'] >= 2.5 and len(s.get('text', '').split()) <= 14:
                    performance={'pose':'explain'} if original_host else {'keys':[{'at':0.3,'pose':POP_POSES[(kin_seen // PAIGE_EVERY) % len(POP_POSES)]}]}
                    s['host'] = {'side': 'left', 'at': 0.2, **performance}
                    count('Paige beside words')
        if kind == 'host' and not s.get('close') and not s.get('big') and first in DENSE:
            s['big'] = True
            count('big boards')
        # a very slow push or pull of the blurred picture behind her, so a held board is not a frozen frame
        bg = s.get('background')
        if kind in ('host', 'kinetic') and bg and bg.get('image') and not bg.get('drift') and not bg.get('view'):
            bg['drift'] = 0.03 if i % 2 else -0.03
            count('background drift')
        # she reacts when something on her board bursts, falls or slams on, then settles (rules C06: under 2 s)
        if kind == 'host' and layers and not grave and not original_host:
            at = next((l.get(k) + (l.get('at') or 0) for l in layers for k in ('popAt', 'fallAt', 'changeAt', 'pullAt') if l.get(k) is not None), None)
            if at is not None and at + 1.5 < s['end'] - s['start']:
                keys = s.setdefault('host', {}).setdefault('keys', [])
                if not any(at - 0.3 <= k['at'] <= at + 1.7 for k in keys):
                    keys += [{'at': round(at, 2), 'pose': 'shocked', 'eyes': 'wide'}, {'at': round(at + 1.5, 2), 'pose': 'explain', 'eyes': 'dot'}]
                    keys.sort(key=lambda k: k['at'])
                    count('Paige reacts')
        if i and not s.get('transition') and not s.get('boxIn'):
            if s.get('template') == 'full-chapter-card' or first == 'chapter':
                s['transition'] = 'paint'
            elif grave:
                pass  # leave the plain fade on hard subjects
            elif kind == 'host' and prev and prev.get('layout') == 'host':
                s['transition'] = 'cut'
                previous_layers = prev.get('screen') or []
                if first and previous_layers and first != previous_layers[0].get('layer') and s['end'] - s['start'] >= 3:
                    s['boxIn'] = BOX_ORDER[box % len(BOX_ORDER)]
                    box += 1
                    count(f"board {s['boxIn']}")
            elif kind == 'kinetic':
                s['transition'] = TO_WORDS[word % len(TO_WORDS)]
                word += 1
            elif kind == 'full':
                s['transition'] = TO_PICTURE[pic % len(TO_PICTURE)]
                pic += 1
            elif kind == 'host':
                s['transition'] = TO_BOARD[board % len(TO_BOARD)]
                board += 1
            fam = lambda x: 'pic' if x and x.get('template') in ('full-broll-image', 'full-clip') else (x or {}).get('template')
            if prev and fam(prev) == fam(s) and not s.get('boxIn') and s.get('transition') in LOUD:
                # two scenes that look alike with a loud move between them read as a glitch (owner, 7 Nov): cut or dissolve only
                soft[0] += 1
                if soft[0] % 2:
                    s['transition'] = 'cut'
                else:
                    s.pop('transition')
                count('soft join between look-alikes')
            if s.get('transition') and s['transition'] == last_tr and s['transition'] != 'cut':
                s.pop('transition')  # a fade here rather than the same move twice
            # owner rule (7 Nov 2026): not a transition on every shot. A loud move is rare (a chapter, a new kind of scene after a long run);
            # every other join is a plain cut.
            if s.get('transition') in LOUD and not (s.get('template') == 'full-chapter-card' or first == 'chapter'):
                if i - last_loud_index < LOUD_GAP or min(s['end']-s['start'], prev['end']-prev['start']) < 1.2:
                    s['transition'] = 'cut'
                    count('loud move cut back to a cut')
            elif not s.get('transition') and not grave:
                s['transition'] = 'cut'
            if s.get('transition'):
                count(f"to {s['transition']}")
                if s['transition'] in LEADS_COLOUR:
                    s['transitionColor'] = LEAD_COLOURS[colour % len(LEAD_COLOURS)]
                    colour += 1
            else:
                count('to fade')
        last_tr = s.get('transition')
        if last_tr in LOUD:
            last_loud_index = i
    return scenes, done


def main(project, apply):
    p = assets_index.project_dir(project) / 'scenes.json'
    data = json.loads(p.read_text(encoding='utf-8'))
    _, done = direct(data['scenes'])
    for k, v in sorted(done.items()):
        print(f'  {k}: {v}')
    if apply:
        p.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
        print(f'written to {p}')
    else:
        print('(nothing written; add --apply)')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    main(sys.argv[1], '--apply' in sys.argv)
