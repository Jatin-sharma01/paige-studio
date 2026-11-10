"""Scene kit: turns a short plan into a whole scenes.json in the Paige house style (the look of the sample reel).

A video's plan is a list of rows, one per scene, in the order they play. Each row names the sentence (or word) the
scene starts on, a scene type and its picture or numbers; the kit works out every time from the voice's word timings,
prepares the pictures (agents/prep), poses Paige, writes the globe shots (agents/globe) and checks the pacing.

    from scenekit import Video
    v = Video('why_us_rich_latin_america_poor')
    v.plan([
        (0,  'kinetic', {'text': 'There is a city in the Sonoran desert called Nogales.', 'em': ['Nogales.']}),
        (1,  'image',   {'f': 'nogales_border_fence_wall.jpg', 'cap': 'Nogales: one city, two countries'}),
        (3,  'globe',   {'to': [-110.94, 31.33], 'width': 14, 'pins': [{'place': [-110.94, 31.33], 'label': 'Nogales', 'at': '@Nogales'}]}),
        ((24, 9), 'host', {'f': 'sonoran_desert_landscape_arizona.jpg'}),   # starts on word 9 of sentence 24
    ])
    v.write()

Anchors: an int is a sentence number (python agents/builder/sentences.py <project> lists them), (sentence, word) a word
inside one. Inside a row, an `at` can be '@word': the first time that word is said after the scene starts.
Directives instead of a scene: ('bg', 'file.jpg') sets the blurred background behind host and stage scenes from here
on; ('side', 'right') puts Paige on the right from here on; ('mood', 'serious') calms her poses (slavery, war, deaths).

Scene types (picture names are files in assets/images/ or assets/documents/):
  kinetic   text typed on, word for word with the voice:   text (default: the sentence), em (words in the accent colour)
  image     a picture whole, full frame, over its blur:    f (or a list, each replacing the last), cap, host (Paige in the corner)
  document  a document whole, full frame, never zoomed:    f, cap
  print     a portrait as a paper print on a stage:        f, cap
  host      Paige beside a picture in the screen box:      f (or a list), cap
  close     Paige close, bigger box:                       f, or card + sub for words in the box
  hdoc      Paige beside a document:                       f
  counter   Paige beside a number counting up:             to, pre, suf, title, at, dec
  bars      Paige beside a bar chart:                      data [(label, value)], title, suf
  globe     3D globe fly-over, full frame:                 to, width, pins, labels, regions, routes, start, host, cap
  hglobe    the globe in Paige's screen box:               same as globe
  stage     stickman cast acting it out:                   cast [{look, x, pose, facing, keys}], bg, objects, texts, preset
  talk      Paige close on a stage, words popping in:      texts [(text, at)], bg
  compare   two pictures side by side, labelled:          left (f, label), right (f, label), at (when the right one comes)
  timeline  dates popping in along a line:                events [(date, label, at)], bg
  chapter   chapter opener, then a picture:                n, title, f, total (how many chapters: the animated opener)
  pile      photos tossed on a desk, one per beat:         photos, ats, desk, title
  board     a cork evidence board with red string:         items, links, ats, link_ats, title
  bubble    a balloon inflating, then bursting:            steps, pop, pop_text, after
  ticker    a dark market screen:                          points, symbol, unit, change, ats
  domino    cause and effect, falling on the words:        steps, ats
  gauge     a dial swinging into the red:                  zones, steps, ats
  iceberg   what you see, then what you do not:            above, below, dive, ats
  race      a bar chart race:                              frames, prefix, suffix, top, ats
  stairs    a figure climbing or falling:                  steps, down, ats
  jenga     a tower that comes down:                       blocks, ats, tremble, fall, pull, pull_at, after
  nest      a small amount inside a huge one:              small, big, verdict, ats
  donut     a share as a ring:                             items, ats
  funnel    a crowd pouring through:                       stages, ats
  loop      a flywheel:                                    steps, center, ats
  burn      cash on fire:                                  items, ats
  flip      a card that turns over:                        front, back, at
  alerts    a phone with notifications:                    items, ats
  press     a newspaper spinning up:                       pages, ats
  tug       a tug of war:                                  left, right, steps, ats
  scorecard a table filling in, chapter by chapter:        columns, rows, from_row, ats
Every scene can also take note (else the sentence) and cap (a lower caption). `kinetic` also takes style (marker, hit,
strips, chalk, over, notebook), f (a picture behind it) and host (Paige pops up to react). v.write(direct=True, sfx=True)
runs the director (agents/builder/director.py) and the sound pass (agents/sound/sound.py).
"""
import json
import re
import sys
from original_assignments import apply_assignments
from scene_plan import apply_scene_plan
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
for sub in ('prep', 'shared', 'globe', 'sound', 'builder'):
    sys.path.insert(0, str(ROOT / 'agents' / sub))
from project_io import locked_project_method
import assets_index  # noqa: E402
import director  # noqa: E402
import globe  # noqa: E402
import prep  # noqa: E402
import sound  # noqa: E402
from sentences import sentences  # noqa: E402

SOURCE = 'Sources in the description'  # chart source line; every figure must be listed there before upload
GENTLE = {'from': [0.5, 0.5, 0.96], 'to': [0.5, 0.5, 1.0]}  # slow push that ends on the whole picture
BACK = {'from': [0.5, 0.5, 1.0], 'to': [0.5, 0.5, 0.95]}  # slow pull back from the whole picture; alternates with GENTLE
# Paige's pose pairs, cycled so neighbouring host scenes differ; calm, one change per idea. Only poses with her
# hands in front, toward the content (owner, 24 Oct: no shrug, hands-behind or think: her back arm swings behind the coat)
POSES = [('explain', 'gesture'), ('gesture', 'point'), ('present', 'explain'), ('explain', 'count'), ('point', 'open'),
         ('open', 'explain'), ('explain', 'weigh'), ('gesture', 'open')]
SERIOUS = [('stand', 'explain'), ('explain', 'open'), ('open', 'stand'), ('explain', 'explain')]
HOST_AVOID = ('shrug', 'handsBehind', 'think')
FPS = 30


def clean(text):
    """Whisper writes '12 -foot', '$35 ,000', 'U .S.': put the words back together for the screen."""
    t = re.sub(r'\s+([,.;:?!%])', r'\1', text)
    t = re.sub(r'(\d)\s*,(\d{3})', r'\1,\2', t)
    t = re.sub(r'\s+-(\w)', r'-\1', t)
    return t.replace('U .S.', 'U.S.').replace('  ', ' ').strip()


class Video:
    def __init__(self, project):
        self.name = project
        self.dir = assets_index.project_dir(project)
        self.scenes_path = self.dir / 'scenes.json'
        old = json.loads(self.scenes_path.read_text(encoding='utf-8'))
        self.meta = {k: old[k] for k in ('title', 'audio', 'words', 'places', 'music', 'chapterTag', 'hostArt') if k in old}
        self.meta.setdefault('audio', 'audio/voice.tight.wav')
        self.meta.setdefault('words', 'audio/voice.tight.words.json')
        self.words = json.loads((self.dir / self.meta['words']).read_text(encoding='utf-8'))
        self.sents = sentences(self.words)
        self.end = round(self.words[-1]['end'] + 0.6, 3)
        self.rows, self.globes, self._fit, self._moves = [], [], {}, 0
        self.parallax = []

    # ---- time ----
    def word_index(self, anchor):
        if isinstance(anchor, tuple):
            s, k = anchor
            if isinstance(k, str):  # (sentence, 'word'): the first time that word is said in it; 'word#2' the second time
                word, _, nth = k.partition('#')
                key, nth = re.sub(r'[^\w]', '', word.lower()), int(nth or 1)
                for i in range(self.sents[s]['first'], self.sents[s]['last'] + 1):
                    if re.sub(r'[^\w]', '', self.words[i]['word'].lower()) == key:
                        nth -= 1
                        if nth == 0:
                            return i
                raise SystemExit(f'"{k}" is not in sentence {s}: {self.sents[s]["text"][:80]}')
            return self.sents[s]['first'] + k
        return self.sents[anchor]['first']

    def _split_long(self, timed, limit):
        """A picture shot that would hold longer than `limit` seconds gets Paige talking on the longest pause past its first 3 s (owner, 8 Nov 2026: no long still pictures)."""
        out = []
        for n, (t, row) in enumerate(timed):
            out.append((t, row))
            if t is None or row[0] in ('bg', 'side', 'mood') or row[1] not in ('image', 'host', 'print'):
                continue
            nxt = next((tt for tt, _ in timed[n + 1:] if tt is not None), self.words[-1]['end'])
            if nxt - t <= limit:
                continue
            best = None
            for i in range(1, len(self.words)):
                st = self.words[i]['start']
                if t + 3 <= st <= nxt - 3:
                    gap = st - self.words[i - 1]['end']
                    if best is None or gap > best[0]:
                        best = (gap, i)
            if best:
                sidx = self.sent_of(best[1])
                anchor = (sidx, best[1] - self.sents[sidx]['first'])
                out.append((self.cut(anchor), (anchor, 'kinetic', ({'f': row[2]['f'], 'style': 'over'} if isinstance(row[2], dict) and row[2].get('f') else {}))))  # the rest of the sentence typed over the picture just shown (talk close-ups were misused here)
        return out

    def cut(self, anchor):
        """Where a scene starts: in the pause before its first word."""
        i = self.word_index(anchor)
        if i == 0:
            return 0.0
        a, b = self.words[i - 1]['end'], self.words[i]['start']
        return round(max(a, b - 0.25) if b - a > 0.5 else (a + b) / 2, 3)

    def at(self, value, s0, s1, default=0.4):
        """A time inside the scene: seconds, or '@word' (the first time it is said in the scene), a beat early."""
        if value is None:
            return default
        if isinstance(value, str) and value.startswith('@'):
            key = re.sub(r'[^\w]', '', value[1:].lower())
            for w in self.words:
                if w['start'] >= s0 - 0.05 and w['start'] < s1 and re.sub(r'[^\w]', '', w['word'].lower()) == key:
                    return round(max(0.0, w['start'] - s0 - 0.15), 2)
            print(f'  warning: "{value[1:]}" is not said between {s0:.1f} and {s1:.1f} s; using {default} s')
            return default
        return float(value)

    def text_of(self, anchor, upto=None):
        i = self.word_index(anchor)
        j = self.word_index(upto) if upto is not None else self.sents[self.sent_of(i)]['last'] + 1
        return clean(' '.join(w['word'].strip() for w in self.words[i:j]))

    def sent_of(self, i):
        return next(s['i'] for s in self.sents if s['first'] <= i <= s['last'])

    # ---- pictures ----
    def pic(self, f):
        for folder in ('images', 'documents', 'maps'):
            if (self.dir / 'assets' / folder / f).exists():
                return f'assets/{folder}/{f}'
        if (self.dir / f).exists():
            return f
        raise SystemExit(f'No picture {f} in assets/images or assets/documents')

    def fit(self, f, box='full'):
        key = (f, box)
        if key not in self._fit:
            self._fit[key] = prep.fit(self.name, self.pic(f), box)
        return self._fit[key]

    def paper(self, f):
        key = (f, 'paper')
        if key not in self._fit:
            self._fit[key] = prep.paper_print(self.name, self.pic(f), 900)
        return self._fit[key]

    def whole(self, f, box='full', at=None):
        self._moves += 1  # push in, then pull back, so neighbouring pictures don't all move the same way
        layer = {'layer': 'image', 'file': self.fit(f, box), 'fit': 'contain', 'move': GENTLE if self._moves % 2 else BACK}
        return {**layer, 'at': at} if at else layer

    # ---- plan ----
    def plan(self, rows):
        self.rows = rows

    def build(self):
        state = {'bg': None, 'side': 'left', 'mood': 'normal'}
        timed = []
        for row in self.rows:
            if row[0] in ('bg', 'side', 'mood'):
                timed.append((None, row))
            else:
                timed.append((self.cut(row[0]), row))
        dj = self.dir / 'direction.json'
        split_long = (json.loads(dj.read_text(encoding='utf-8')).get('split_long') if dj.exists() else None)
        if split_long:
            timed = self._split_long(timed, float(split_long))
        starts = [t for t, _ in timed if t is not None]
        if starts != sorted(starts) or len(set(starts)) != len(starts):
            bad = [(a, b) for a, b in zip(starts, starts[1:]) if b <= a]
            where = [(r[0], r[1]) for tt, r in timed if tt is not None and any(abs(tt - x) < 1e-6 for p in bad[:3] for x in p)]
            raise SystemExit(f'Rows out of order or on the same word: {bad[:5]} {where}')
        if starts[0] != 0:
            raise SystemExit('The first row must start on sentence 0')
        self.serious = set()
        scenes, n, nxt = [], 0, iter(starts[1:] + [self.end])
        for t, row in timed:
            if t is None:
                state[row[0]] = row[1]
                continue
            end = next(nxt)
            n += 1
            anchor, kind, args = row[0], row[1], dict(row[2]) if len(row) > 2 else {}
            sid = f's{n:03d}'
            if state['mood'] == 'serious':
                self.serious.add(sid)
            base = {'id': sid, 'start': t, 'end': end, 'note': args.pop('note', None) or f'{kind}: {self.text_of(anchor)[:90]}'}
            body = getattr(self, f'_{kind}')(sid, t, end, anchor, args, state, n)
            cap = args.get('cap')
            if cap and 'caption' not in body:
                body['caption'] = {'text': cap, 'at': 0.3}
            self._extras(body, args, t, end)
            scenes.append({**base, **body})
        return scenes

    @locked_project_method
    def write(self, direct=False, sfx=False, numeric_sync=False, original_choices=True, planning=True):
        """direct=True runs agents/builder/director.py over the plan (it only fills in what the rows left unset);
        sfx=True places the synthesised effects from agents/sound/sound.py."""
        scenes = self.build()
        if direct:
            dj = self.dir / 'direction.json'
            opts = json.loads(dj.read_text(encoding='utf-8')) if dj.exists() else {}
            _, done = director.direct(scenes, self.serious, kinetic_styles=opts.get('kinetic_styles'), kinetic_plain=bool(opts.get('kinetic_plain')), original_host=self.meta.get('hostArt')=='original')
            print('  director: ' + ', '.join(f'{k} {v}' for k, v in sorted(done.items())))
        if numeric_sync:
            from numeric_timing import retime_numeric_reveals
            scenes, changed, unresolved = retime_numeric_reveals(scenes, self.words)
            (self.dir / 'review').mkdir(exist_ok=True)
            (self.dir / 'review/numeric_timing.json').write_text(json.dumps({'changed': changed, 'unresolved': unresolved}, indent=2) + '\n', encoding='utf-8')
        out = {'title': self.meta.get('title'), 'channel': 'paige', 'audio': self.meta['audio'], 'words': self.meta['words']}
        for k in ('music', 'chapterTag', 'hostArt'):
            if self.meta.get(k):
                out[k] = self.meta[k]
        if self.meta.get('places'):
            out['places'] = self.meta['places']
        out['scenes'] = scenes
        if self.globes:
            # globe clips are named by what they show, not by scene number, so adding or removing a scene
            # elsewhere never makes a finished clip look stale (or point at the wrong scene)
            shots = globe.build_shots(self.globes, FPS)
            named = {sid: globe.fingerprint(shot) for sid, shot in shots.items()}
            for sc in scenes:
                for layer in sc.get('layers', []) + sc.get('screen', []):
                    if layer.get('file', '').startswith('assets/clips/globe_') and sc['id'] in named:
                        layer['file'] = f"assets/clips/globe_{named[sc['id']]}.mp4"
            shots = {named[k]: v for k, v in shots.items()}
            globe.adopt_old_clips(self.name, shots)
            globe.write_shots(self.name, shots)
        if sfx:
            # Already inside Video.write's project lease. Automatic editorial
            # passes finish before durable native choices and clip assignments.
            sound._make_pack(self.name)
            result = sound.place_document(self.dir, out)
            print(f"  sound: {result['placed']} new cues; {result['speechMetered']} metered under speech")
        if planning:
            out = apply_scene_plan(self.dir, out)
            scenes = out['scenes']
        if original_choices:
            out['scenes'] = scenes = apply_assignments(self.dir, scenes)
        sound._write_document(self.scenes_path, out)
        if self.parallax:
            (self.dir / 'parallax').mkdir(exist_ok=True)
            (self.dir / 'parallax' / 'specs.json').write_text(json.dumps(self.parallax, indent=1), encoding='utf-8')
        lens = [s['end'] - s['start'] for s in scenes]
        kinds = {}
        for s in scenes:
            kinds[s['template']] = kinds.get(s['template'], 0) + 1
        print(f'{len(scenes)} scenes, {self.end:.1f} s, {len(self.globes)} globe shots; scene length {min(lens):.1f} to {max(lens):.1f} s, '
              f'average {sum(lens) / len(lens):.1f} s')
        print('  ' + ', '.join(f'{k} {v}' for k, v in sorted(kinds.items(), key=lambda x: -x[1])))
        for s, ln in zip(scenes, lens):
            if ln < 1.2 or ln > 14:
                print(f'  check {s["id"]} ({ln:.1f} s): {s["note"][:70]}')

    # ---- shared pieces ----
    HOST_MOTION = {'push': 0.035, 'focus': [1240, 476]}  # the engine's default creep for host scenes

    def _extras(self, body, a, t, end):
        """Any row can add: tr (transition: fade, push, cut, whip, zoom, wipe, flash, paint, bucket, tear, shutter, pixel, slam),
        stamps [(text, at, style, x, y)] (styles: stamp, sign, tag, name, burst, speech, sticky), marks [(type, box, at)]
        (types: circle, arrow, underline, spot), punch ['@word' or seconds] (the camera bumps in), push (how far it creeps in),
        big (a host board about 30% larger), box_in (a host board's arrival: drop, rise, slide, swing)."""
        if a.get('tr'):
            body['transition'] = a['tr']
        if a.get('big') and body.get('layout') == 'host':
            body['big'] = True
        if a.get('box_in') and body.get('layout') == 'host':
            body['boxIn'] = a['box_in']
            body.setdefault('transition', 'cut')
        if a.get('stamps'):
            out = []
            for st in a['stamps']:
                text, at, style, x, y, color, size = (list(st) + [None] * 7)[:7]
                d = {'text': text, 'at': round(self.at(at, t, end, 0.4), 2)}
                for k, v in (('style', style), ('x', x), ('y', y), ('color', color), ('size', size)):
                    if v is not None:
                        d[k] = v
                out.append(d)
            body['stamps'] = out
        if a.get('marks'):
            body['marks'] = [{'type': m[0], 'box': list(m[1]), 'at': round(self.at(m[2] if len(m) > 2 else None, t, end, 0.5), 2)} for m in a['marks']]
        punch = [round(self.at(x, t, end), 2) for x in a.get('punch', [])]
        if punch or 'push' in a:
            m = dict(body.get('motion') or (self.HOST_MOTION if body.get('layout') == 'host' else {}))
            if punch:
                m['punch'] = sorted(set(m.get('punch', []) + punch))
            if 'push' in a:
                m['push'] = a['push']
            body['motion'] = m

    def point_at(self, keys, times, layer_at=0.2):
        """Paige points at each part of a board as it lands, then opens her hand to present it."""
        if self.meta.get('hostArt')=='original':
            return keys  # an original open-hand explanation is not a contact point
        out = list(keys['keys'])
        for i, x in enumerate(times or []):
            at = round(x + layer_at, 2)
            out = [k for k in out if abs(k['at'] - at) > 0.6]
            out.append({'at': max(0.3, round(at - 0.15, 2)), 'pose': 'point' if i % 2 == 0 else 'present'})
        return {'keys': sorted(out, key=lambda k: k['at'])}

    def host_keys(self, n, dur, state, extra=()):
        if self.meta.get('hostArt')=='original' and not extra:
            return {'pose':'think' if state['mood']=='serious' else 'explain'}
        pair = (SERIOUS if state['mood'] == 'serious' else POSES)[n % (len(SERIOUS) if state['mood'] == 'serious' else len(POSES))]
        keys = [{'at': 0.3, 'pose': pair[0]}]
        if dur > 3.2:
            keys.append({'at': round(min(dur - 1.0, max(1.6, dur * 0.48)), 2), 'pose': pair[1], **({'brows': 'raised'} if n % 3 == 0 and state['mood'] != 'serious' else {})})
        return {'keys': sorted(keys + list(extra), key=lambda k: k['at'])}

    def bg(self, state, f=None, blur=None, dim=None):
        f = f or state['bg']
        if not f:
            return None
        img = self.fit(f, 'full')
        # Preserve the author's actual subject. Repetition is an editorial warning,
        # never a reason to silently substitute a different person's/place's photo.
        b = {'image': img}
        if blur is not None:
            b['blur'] = blur
        if dim is not None:
            b['dim'] = dim
        return b

    def with_bg(self, scene, state, f=None, **kw):
        b = self.bg(state, f, **kw)
        if b:
            scene['background'] = b
        return scene

    # ---- scene types ----
    def _kinetic(self, sid, t, end, anchor, a, state, n):
        text = a.get('text') or self.text_of(anchor)
        s = {'layout': 'kinetic', 'template': 'kinetic-hook', 'text': text, **({'emphasis': a['em']} if a.get('em') else {})}
        if a.get('style'):
            s['style'] = a['style']  # paper, marker, hit, strips, chalk, over, notebook
        if a.get('f'):
            s['background'] = {'image': self.fit(a['f'], 'full'), 'blur': a.get('blur', 4), 'dim': a.get('dim', 0.25)}
        if a.get('host'):
            s['host'] = {'side': state['side'], 'at': 0.2, **self.host_keys(n, end - t, state)}
        return s

    def _image(self, sid, t, end, anchor, a, state, n):
        files = a['f'] if isinstance(a['f'], list) else [a['f']]
        ats = a.get('ats') or [round((end - t) * i / len(files), 2) for i in range(len(files))]
        layers = [self.whole(f, 'full', self.at(x, t, end) if i else None) for i, (f, x) in enumerate(zip(files, ats))]
        if a.get('wipe'):
            # then/now: both pictures hold still and the second wipes in over the first
            for i, ly in enumerate(layers):
                ly['move'] = 'none'
                if i:
                    ly['enter'] = 'wipe'
        if a.get('cover'):
            # fills the frame (cropped) when the picture is wide enough; a tall picture keeps its whole shape
            try:
                from PIL import Image
                im = Image.open(self.dir / self.fit(files[0], 'full'))
                if im.width / im.height >= 1.25:
                    for ly in layers:
                        ly['fit'] = 'cover'
            except Exception:
                pass
        s = {'layout': 'full', 'template': 'full-then-now-wipe' if a.get('wipe') else 'full-broll-image', 'layers': layers,
             'background': {'image': self.fit(files[0], 'full'), 'blur': 28, 'dim': 0.35}}
        if a.get('host'):
            s['host'] = {'side': state['side'], 'at': 0.4, **self.host_keys(n, end - t, state)}
        return s

    def _parallax(self, sid, t, end, anchor, a, state, n):
        """A still picture moved as 2.5D (agents/parallax/parallax.py renders it to a clip): f, strength (px, default 22), push (zoom, default 0.07)."""
        pic = self.pic(a['f'])
        dur = round(end - t, 2)
        stem = Path(pic).stem
        seed = len(self.parallax)
        out = f'assets/clips/parallax_{stem}_{int(dur * 10)}_{seed % 2}.mp4'
        self.parallax.append({'picture': pic, 'dur': dur, 'out': out, 'seed': seed, **{k: a[k] for k in ('strength', 'push') if k in a}})
        s = {'layout': 'full', 'template': 'full-clip', 'layers': [{'layer': 'video', 'file': out, 'fit': 'cover', 'credit': False}],
             'background': {'image': self.fit(a['f'], 'full'), 'blur': 28, 'dim': 0.35}}
        if a.get('host'):
            s['host'] = {'side': state['side'], 'at': 0.4, **self.host_keys(n, end - t, state)}
        return s

    def _footage(self, sid, t, end, anchor, a, state, n):
        """Archive film clip (assets/clips/<f>.mp4) played muted, full frame; the credit line comes from assets/index.json. f, from (s), rate."""
        layer = {'layer': 'video', 'file': f"assets/clips/{a['f']}.mp4", 'fit': 'cover'}
        for k in ('from', 'rate'):
            if k in a:
                layer[k] = a[k]
        s = {'layout': 'full', 'template': 'full-clip', 'layers': [layer]}
        if a.get('host'):
            s['host'] = {'side': state['side'], 'at': 0.4, **self.host_keys(n, end - t, state)}
        return s

    def _document(self, sid, t, end, anchor, a, state, n):
        return {'layout': 'full', 'template': 'full-document', 'layers': [{'layer': 'document', 'file': self.fit(a['f'], 'full')}]}

    def _print(self, sid, t, end, anchor, a, state, n):
        return {'layout': 'stage', 'template': 'stage-paper-print', 'ground': 1080, 'characters': [],
                'background': {'image': self.fit(a['f'], 'full'), 'blur': 28, 'dim': 0.35},
                'cutouts': [{'file': self.paper(a['f']), 'x': 960, 'y': 1040, 'h': 960, 'tilt': -1.6 if n % 2 else 1.4, 'enter': 'pop', 'motion': 'none'}]}

    def _host(self, sid, t, end, anchor, a, state, n):
        files = a['f'] if isinstance(a['f'], list) else [a['f']]
        ats = a.get('ats') or [round((end - t) * i / len(files), 2) for i in range(len(files))]
        screen = [self.whole(f, 'host', self.at(x, t, end) if i else None) for i, (f, x) in enumerate(zip(files, ats))]
        s = {'layout': 'host', 'template': 'host-painting', 'side': state['side'], 'host': self.host_keys(n, end - t, state), 'screen': screen}
        return self.with_bg(s, state, a.get('bg'))

    def _close(self, sid, t, end, anchor, a, state, n):
        screen = [{'layer': 'card', 'text': a['card'], **({'sub': a['sub']} if a.get('sub') else {}), 'at': 0.5}] if a.get('card') else [self.whole(a['f'], 'close')]
        s = {'layout': 'host', 'template': 'host-close-talk', 'close': True, 'side': state['side'], 'host': self.host_keys(n + 3, end - t, state), 'screen': screen}
        return self.with_bg(s, state, a.get('bg'))

    def _hdoc(self, sid, t, end, anchor, a, state, n):
        s = {'layout': 'host', 'template': 'host-document', 'side': state['side'], 'host': self.host_keys(n, end - t, state),
             'screen': [{'layer': 'document', 'file': self.fit(a['f'], 'host')}]}
        return self.with_bg(s, state, a.get('bg'))

    def _counter(self, sid, t, end, anchor, a, state, n):
        land = self.at(a.get('at'), t, end, 1.8)
        dur = 1.6
        layer = {'layer': 'chart', 'chart': 'counter', 'title': a['title'], 'from': a.get('from', 0), 'to': a['to'], 'decimals': a.get('dec', 0),
                 'dur': dur, 'at': round(max(0.2, land - dur), 2), 'source': a.get('source', SOURCE), 'roll': a.get('roll', True)}
        for k, field in (('pre', 'prefix'), ('suf', 'suffix')):
            if a.get(k):
                layer[field] = a[k]
        s = {'layout': 'host', 'template': 'host-money-counter', 'side': state['side'], 'host': self.host_keys(n, end - t, state), 'screen': [layer]}
        return self.with_bg(s, state, a.get('bg'))

    def _bars(self, sid, t, end, anchor, a, state, n):
        layer = {'layer': 'chart', 'chart': 'bars', 'title': a['title'], 'data': [{'label': l, 'value': v} for l, v in a['data']],
                 'source': a.get('source', SOURCE), 'at': 0.3}
        if a.get('suf'):
            layer['suffix'] = a['suf']
        s = {'layout': 'host', 'template': 'host-chart', 'side': state['side'], 'host': self.host_keys(n, end - t, state), 'screen': [layer]}
        return self.with_bg(s, state, a.get('bg'))

    def _globe_spec(self, sid, t, end, a):
        spec = {'id': sid, 'dur': round(end - t, 3), 'to': a['to'], 'width': a.get('width', 30)}
        for k in ('start', 'pitch', 'bearing', 'label_scale'):
            if k in a:
                spec[k] = a[k]
        for k in ('pins', 'labels', 'regions', 'routes'):
            if a.get(k):
                spec[k] = [{**x, 'at': self.at(x.get('at'), t, end, 1.0)} for x in a[k]]
        self.globes.append(spec)
        return {'layer': 'video', 'file': f'assets/clips/globe_{sid}.mp4', 'fit': 'cover', 'credit': False}

    def _globe(self, sid, t, end, anchor, a, state, n):
        s = {'layout': 'full', 'template': 'full-globe-map', 'layers': [self._globe_spec(sid, t, end, a)]}
        if a.get('host'):
            s['host'] = {'side': state['side'], 'at': 0.4, **self.host_keys(n, end - t, state)}
        return s

    def _hglobe(self, sid, t, end, anchor, a, state, n):
        s = {'layout': 'host', 'template': 'host-globe-map', 'side': state['side'], 'host': self.host_keys(n, end - t, state),
             'screen': [self._globe_spec(sid, t, end, a)]}
        return self.with_bg(s, state, a.get('bg'))

    def _stage(self, sid, t, end, anchor, a, state, n):
        cast = []
        for c in a['cast']:
            c = dict(c)
            # a pose change that would land after the scene ends is dropped (scenes get shorter when a plan is split)
            keys = [x for x in ({**k, 'at': self.at(k.get('at'), t, end)} for k in c.pop('keys', [])) if x['at'] < end - t - 0.2]
            cast.append({'scale': 1.5, 'pose': 'stand', 'idle': False, **c, **({'keys': keys} if keys else {})})
        s = {'layout': 'stage', 'template': 'stage-two-characters', 'ground': a.get('ground', 1072), 'characters': cast}
        # Stage direction uses the engine's existing camera schema. Resolve word
        # anchors here, just like character actions, so plans remain voice-led.
        if a.get('camera'):
            camera = dict(a['camera'])
            camera['keys'] = sorted(
                ({**k, 'at': self.at(k.get('at', 0), t, end)}
                 for k in camera.get('keys', [])), key=lambda k: k['at'])
            camera['keys'] = [k for k in camera['keys'] if 0 <= k['at'] < end - t]
            s['camera'] = camera
        if 'outline' in a:
            s['outline'] = a['outline']
        if a.get('objects'):
            s['objects'] = [{**o, **({'at': self.at(o['at'], t, end)} if 'at' in o else {})} for o in a['objects']]
        if a.get('texts'):
            s['texts'] = [{'text': x, 'x': 960 if len(it) < 3 else it[2], 'y': 200 if len(it) < 4 else it[3], 'box': True, 'at': self.at(at, t, end)}
                          for it in a['texts'] for x, at in [it[:2]]]
        if a.get('preset'):
            s['background'] = {'preset': a['preset']}
        else:
            self.with_bg(s, state, a.get('bg'), blur=a.get('blur', 14), dim=a.get('dim', 0.35))
        return s

    def _talk(self, sid, t, end, anchor, a, state, n):
        # Paige stands left of centre and the camera frames her off-centre, so the words get the right half of the
        # screen with room between her hand and the boxes (owner, 24 Oct: she was too close to the words)
        s = {'layout': 'stage', 'template': 'stage-talking-closeup', 'ground': 1000,
             'characters': [{'look': 'host', 'x': 760, 'scale': 1.6, 'talk': True, 'idle': False, **self.host_keys(n + 1, end - t, state)}],
             'camera': {'keys': [{'at': 0, 'zoom': 1.9, 'focus': [990, 550], 'dur': 0}]}}
        if not a.get('texts') and a.get('auto_texts', True):
            # never an empty shot (owner, 8 Nov 2026): Paige gets the key words of what she is saying, each on the word itself
            said = [w for w in self.words if t - 0.05 <= w['start'] < end]
            line = clean(' '.join(w['word'].strip() for w in said))
            picks = []
            for p in director.pick_emphasis(line, limit=2):
                if p and not any(p.lower() == q.lower() for q in picks):
                    picks.append(p)
            texts = []
            for p in picks:
                key = re.sub(r'[^\w]', '', p.lower())
                hit = next((w for w in said if re.sub(r'[^\w]', '', w['word'].lower()) == key), None)
                if hit:
                    texts.append((p, round(max(0.0, hit['start'] - t - 0.15), 2)))
            if texts:
                a = {**a, 'texts': texts}
        if a.get('texts'):
            # on the side Paige faces, so she looks at what she is explaining
            s['texts'] = [{'text': x, 'x': a.get('x', 1540), 'y': a.get('y', 300) + 150 * i, 'box': True, 'at': self.at(at, t, end), **({'size': a['size']} if a.get('size') else {})} for i, (x, at) in enumerate(a['texts'])]
        return self.with_bg(s, state, a.get('bg'), blur=10, dim=0.2)

    def _compare(self, sid, t, end, anchor, a, state, n):
        """Two pictures side by side as paper prints, each with a label: north vs south, then vs now."""
        (lf, ll), (rf, rl) = a['left'], a['right']
        at2 = self.at(a.get('at'), t, end, min(1.2, (end - t) * 0.3))
        return {'layout': 'stage', 'template': 'stage-compare', 'ground': 1080, 'characters': [],
                'background': {'image': self.fit(lf, 'full'), 'blur': 30, 'dim': 0.45},
                'cutouts': [{'file': self.paper(lf), 'x': 500, 'y': 900, 'h': 600, 'tilt': -2, 'enter': 'slide-left', 'motion': 'none'},
                            {'file': self.paper(rf), 'x': 1420, 'y': 900, 'h': 600, 'tilt': 2, 'enter': 'slide-right', 'motion': 'none', 'at': at2}],
                'texts': [{'text': ll, 'x': 500, 'y': 1010, 'box': True, 'at': 0.3}, {'text': rl, 'x': 1420, 'y': 1010, 'box': True, 'at': at2 + 0.3}]}

    def _timeline(self, sid, t, end, anchor, a, state, n):
        """Dates pop in along a line, left to right, each on its word: [(date, label, at), ...]."""
        events = a['events']
        step = 1500 / max(1, len(events) - 1) if len(events) > 1 else 0
        texts = [{'text': '─' * 40, 'x': 960, 'y': 560, 'size': 60, 'at': 0}]
        for i, (date, label, at) in enumerate(events):
            x = round(210 + step * i) if len(events) > 1 else 960
            when = self.at(at, t, end, 0.4 + i * 0.8)
            texts += [{'text': date, 'x': x, 'y': 500, 'size': 72, 'box': True, 'at': when},
                      {'text': label, 'x': x, 'y': 680, 'size': 44, 'box': True, 'at': when + 0.2}]
        return self.with_bg({'layout': 'stage', 'template': 'stage-timeline', 'ground': 1080, 'characters': [], 'texts': texts}, state, a.get('bg'), blur=24, dim=0.45)

    def _chapter(self, sid, t, end, anchor, a, state, n):
        # with total= the animated opener (a brush stroke, the number stamped on, progress dots); else the plain card
        first = {'layer': 'chapter', 'n': a['n'], 'title': a['title'], 'total': a['total']} if a.get('total') else {'layer': 'card', 'text': f"Chapter {a['n']}", 'sub': a['title'], 'size': 120}
        return {'layout': 'full', 'template': 'full-chapter-card',
                'layers': [first,
                           {**self.whole(a['f'], 'full'), 'at': round(min(2.6, (end - t) * 0.5), 2)}],
                'background': {'image': self.fit(a['f'], 'full'), 'blur': 28, 'dim': 0.35}}


    # ---- timing text panels to the voice ----
    STOP = {'the', 'and', 'of', 'a', 'an', 'in', 'to', 'for', 'on', 'at', 'his', 'her', 'with', 'was', 'were', 'that', 'this', 'from', 'by', 'is', 'are', 'it', 'its', 'as'}

    def _spoken(self, t, end):
        """The words said in this scene: [(normalised word, start second)]."""
        return [(re.sub(r'[^\w]', '', w['word'].lower()), w['start']) for w in self.words if t - 0.05 <= w['start'] < end]

    def _quote_times(self, text, t, end, layer_at=0.2, lead=0.05):
        """When each word of a quote is typed: as the voice says it. Words the voice doesn't say (a paraphrase) are placed
        between their neighbours."""
        spoken = self._spoken(t, end)
        norm = [re.sub(r'[^\w]', '', w.lower()) for w in text.split()]
        found, cur = [], 0
        for w in norm:
            hit = None
            for j in range(cur, min(len(spoken), cur + 8)):
                a, b = spoken[j][0], w
                if a == b or (len(b) > 3 and (a.startswith(b[:4]) or b.startswith(a[:4])) and len(a) > 3):
                    hit = j
                    break
            if hit is None:
                found.append(None)
            else:
                found.append(spoken[hit][1])
                cur = hit + 1
        known = [i for i, x in enumerate(found) if x is not None]
        if not known:
            return None
        out = list(found)
        for i, x in enumerate(out):
            if x is None:
                prev = max((k for k in known if k < i), default=None)
                nxt = min((k for k in known if k > i), default=None)
                if prev is not None and nxt is not None:
                    out[i] = found[prev] + (found[nxt] - found[prev]) * (i - prev) / (nxt - prev)
                elif prev is not None:
                    out[i] = found[prev] + 0.3 * (i - prev)
                else:
                    out[i] = found[nxt] - 0.3 * (nxt - i)
        times = [round(max(0.0, x - t - layer_at - lead), 2) for x in out]
        return [max(a, b) for a, b in zip(times, [0] + times[:-1])]  # never out of order

    def _item_times(self, labels, t, end, lead, layer_at=0.2):
        """When each item of a list, stats row or timeline appears: just before the voice reaches it (its first
        meaningful word); items the voice doesn't name follow the one before."""
        spoken = self._spoken(t, end)
        cur, out = 0, []
        for label in labels:
            keys = [re.sub(r'[^\w]', '', w.lower()) for w in str(label).split()]
            keys = [k for k in keys if len(k) > 3 and k not in self.STOP and not k.isdigit()]
            hit = None
            for j in range(cur, len(spoken)):
                if any(spoken[j][0] == k or (len(k) > 4 and spoken[j][0].startswith(k[:5])) for k in keys):
                    hit = j
                    break
            if hit is None:
                out.append(None)
            else:
                out.append(spoken[hit][1])
                cur = hit + 1
        for i, x in enumerate(out):
            if x is None:
                out[i] = (out[i - 1] + 1.6) if i and out[i - 1] is not None else (spoken[0][1] if spoken else t)
        times = [round(max(0.0, x - t - layer_at - lead), 2) for x in out]
        return [max(a, b) for a, b in zip(times, [0] + times[:-1])]

    # ---- text panels and 2D maps (engine/src/layers/panels.ts, layers/map.ts) ----
    def _panel(self, sid, t, end, a, state, n, layer, template_host, template_full):
        """The panel fills the frame (full=True) or sits in Paige's screen box (default); host=True adds her to a full one."""
        if a.get('full'):
            s = {'layout': 'full', 'template': template_full, 'layers': [layer]}
            if a.get('host'):
                s['host'] = {'side': state['side'], 'at': 0.4, **self.host_keys(n, end - t, state)}
            return s
        s = {'layout': 'host', 'template': template_host, 'side': state['side'], 'host': self.host_keys(n, end - t, state), 'screen': [layer]}
        return self.with_bg(s, state, a.get('bg'))

    def _quote(self, sid, t, end, anchor, a, state, n):
        text = a.get('text') or self.text_of(anchor)
        layer = {'layer': 'quote', 'text': text, 'by': a.get('by', ''), 'at': 0.2}
        times = self._quote_times(text, t, end)
        if times:
            layer['times'] = times
        if a.get('year'):
            layer['year'] = a['year']
        if a.get('size'):
            layer['size'] = a['size']
        if a.get('dur'):
            layer['dur'] = a['dur']
        return self._panel(sid, t, end, a, state, n, layer, 'host-quote', 'full-quote-card')

    def _stats(self, sid, t, end, anchor, a, state, n):
        layer = {'layer': 'stats', 'title': a.get('title', ''), 'items': [{'value': v, 'label': l} for v, l in a['items']], 'at': 0.2}
        if a.get('source'):
            layer['source'] = a['source']
        layer['times'] = self._word_times(a, t, end) or self._item_times([l for _, l in a['items']], t, end, lead=1.1)  # ats: '@word' per item, to land on the figure's own word
        return self._panel(sid, t, end, a, state, n, layer, 'host-stats-row', 'full-stats-row')

    def _list(self, sid, t, end, anchor, a, state, n):
        layer = {'layer': 'list', 'title': a.get('title', ''), 'items': a['items'], 'mark': a.get('mark', 'tick'), 'at': 0.2}
        layer['times'] = self._item_times(a['items'], t, end, lead=0.15)
        return self._panel(sid, t, end, a, state, n, layer, 'host-checklist', 'full-checklist')

    def _life(self, sid, t, end, anchor, a, state, n):
        layer = {'layer': 'timeline', 'title': a.get('title', ''), 'events': [{'year': y, 'label': l} for y, l in a['events']], 'at': 0.2}
        if a.get('dur'):
            layer['dur'] = a['dur']
        return self._panel(sid, t, end, a, state, n, layer, 'host-life-timeline', 'full-life-timeline')

    def _versus(self, sid, t, end, anchor, a, state, n):
        layer = {'layer': 'versus', 'title': a.get('title', ''), 'left': a['left'], 'right': a['right'],
                 'rows': [{'left': l, 'right': r} for l, r in a['rows']], 'at': 0.2}
        if a.get('step'):
            layer['step'] = a['step']
        return self._panel(sid, t, end, a, state, n, layer, 'host-versus', 'full-versus')

    def _headline(self, sid, t, end, anchor, a, state, n):
        layer = {'layer': 'headline', 'paper': a['paper'], 'text': a['text'], 'at': 0.2}
        for k in ('sub', 'date', 'dur'):
            if a.get(k):
                layer[k] = a[k]
        return self._panel(sid, t, end, a, state, n, layer, 'host-newspaper-headline', 'full-newspaper-headline')

    # ---- picture-the-number panels (engine/src/layers/visuals.ts) ----
    # Each part lands on the word that names it: give `ats` (one '@word' or seconds per part) to choose the words,
    # otherwise the part's label is looked for in the voice, like a list item.
    def _times(self, a, labels, t, end, lead=0.3):
        # never later than 1.3 s before the scene ends: a figure that starts counting later than that stops short of its real value
        latest = max(0.0, end - t - 1.3)
        if a.get('ats'):
            return [min(latest, round(max(0.0, self.at(x, t, end) - 0.2), 2)) for x in a['ats']]
        return [min(latest, x) for x in self._item_times(labels, t, end, lead=lead)]

    def _visual(self, sid, t, end, a, state, n, layer, name, labels, lead=0.3):
        for k in ('title', 'source'):
            if a.get(k):
                layer[k] = a[k]
        layer.setdefault('source', a.get('source', SOURCE))
        layer['times'] = self._times(a, labels, t, end, lead)
        layer['at'] = 0.2
        s = self._panel(sid, t, end, a, state, n, layer, f'host-{name}', f'full-{name}')
        if s['layout'] == 'host':
            s['host'] = self.point_at(s['host'], layer['times'])
        return s

    def _flow(self, sid, t, end, anchor, a, state, n):
        """Who pays whom: nodes [(label, icon)], links [(from, to, label)], coins travel along each link on its word."""
        nodes = [{'label': x[0], **({'icon': x[1]} if len(x) > 1 and x[1] else {})} for x in a['nodes']]
        links = [{'from': k[0], 'to': k[1], **({'label': k[2]} if len(k) > 2 and k[2] else {})} for k in a['links']]
        layer = {'layer': 'flow', 'nodes': nodes, 'links': links}
        return self._visual(sid, t, end, a, state, n, layer, 'flow', [k.get('label') or nodes[k['to']]['label'] for k in links])

    def _trend(self, sid, t, end, anchor, a, state, n):
        """A line drawing itself through recorded points [(label, value, text)]; notes [(index, text)]; it reaches each
        point on its word (ats), or the year label is looked for in the voice."""
        pts = [{'label': str(p[0]), 'value': p[1], **({'text': p[2]} if len(p) > 2 else {})} for p in a['points']]
        layer = {'layer': 'trend', 'points': pts}
        for k in ('unit', 'min', 'max'):
            if a.get(k) is not None:
                layer[k] = a[k]
        if a.get('notes'):
            layer['notes'] = [{'i': i, 'text': x} for i, x in a['notes']]
        if a.get('ats'):
            layer['times'] = [round(max(0.0, self.at(x, t, end) - 0.2), 2) for x in a['ats']]
        for k in ('title', 'source'):
            if a.get(k):
                layer[k] = a[k]
        layer.setdefault('source', SOURCE)
        layer['at'] = 0.2
        if 'times' not in layer:
            layer['dur'] = a.get('dur', round(max(2.0, (end - t) * 0.7), 2))
        s = self._panel(sid, t, end, a, state, n, layer, 'host-trend-line', 'full-trend-line')
        return s

    def _flap(self, sid, t, end, anchor, a, state, n):
        """Airport split-flap board: rows [(label, value)], each flipping in on its word."""
        rows = [{'label': r[0], 'value': r[1]} for r in a['rows']]
        layer = {'layer': 'flap', 'rows': rows}
        return self._visual(sid, t, end, a, state, n, layer, 'flap-board', [r['label'] for r in rows])

    def _myth(self, sid, t, end, anchor, a, state, n):
        """The popular claim, struck through with a verdict stamp on `at`, then the record: claim, fact, verdict, by."""
        layer = {'layer': 'myth', 'claim': a['claim'], 'fact': a['fact'], 'at': 0.2,
                 'factAt': round(max(0.6, self.at(a.get('at'), t, end, 2.5) - 0.2), 2)}
        for k in ('verdict', 'by', 'label', 'source'):
            if a.get(k):
                layer[k] = a[k]
        return self._panel(sid, t, end, a, state, n, layer, 'host-myth-fact', 'full-myth-fact')

    def _build(self, sid, t, end, anchor, a, state, n):
        """Houses building themselves: houses = how many, label = the line under them (on its word with label_at)."""
        layer = {'layer': 'build', 'houses': a.get('houses', 3), 'at': 0.2}
        for k in ('title', 'label', 'each', 'step', 'source'):
            if a.get(k):
                layer[k] = a[k]
        if a.get('label_at'):
            layer['labelAt'] = round(max(0.0, self.at(a['label_at'], t, end) - 0.2), 2)
        if a.get('ats'):
            layer['times'] = [round(max(0.0, self.at(x, t, end) - 0.2), 2) for x in a['ats']]
        return self._panel(sid, t, end, a, state, n, layer, 'host-house-builder', 'full-house-builder')

    def _calendar(self, sid, t, end, anchor, a, state, n):
        """A tear-off calendar flipping from one year to another: start, stop (years), sub = the line after it lands."""
        layer = {'layer': 'calendar', 'from': a['start'], 'to': a['stop'], 'at': 0.2}
        for k in ('title', 'sub', 'dur', 'source'):
            if a.get(k):
                layer[k] = a[k]
        return self._panel(sid, t, end, a, state, n, layer, 'host-calendar-flip', 'full-calendar-flip')

    def _title(self, sid, t, end, anchor, a, state, n):
        """The question as an animated title over a blurred picture: text (
 for a new line), icons = how many land under it."""
        layer = {'layer': 'title', 'text': a['text'], 'at': 0.0}
        for k in ('sub', 'icons', 'icon', 'size'):
            if a.get(k) is not None:
                layer[k] = a[k]
        s = {'layout': 'full', 'template': 'full-title-drop', 'layers': [layer], 'motion': {'push': 0.05}}
        if a.get('f'):
            s['background'] = {'image': self.fit(a['f'], 'full'), 'blur': 10, 'dim': 0.2}
        return s

    def _road(self, sid, t, end, anchor, a, state, n):
        """One stop of a road trip: stops [(year, label)], focus = this stop, f = its picture (pops in as a print)."""
        layer = {'layer': 'road', 'stops': [{'label': lab, **({'year': y} if y else {})} for y, lab in a['stops']], 'focus': a['focus'], 'at': 0.0}
        if a.get('from') is not None:
            layer['from'] = a['from']
        s = {'layout': 'full', 'template': 'full-road-trip', 'layers': [layer], 'transition': a.get('tr', 'cut')}
        if a.get('f'):
            at = round(min(0.75, (end - t) * 0.4), 2)
            s['cutouts'] = [{'file': self.paper(a['f']), 'x': 1470, 'y': 610, 'h': 430, 'tilt': -3 if n % 2 else 3, 'enter': 'pop', 'motion': 'none', 'at': at, 'depth': 'front'}]
        return s

    def _receipt(self, sid, t, end, anchor, a, state, n):
        """A sum on a till receipt: lines [(label, value, op)], op '', '+', '-', 'x' or '=' (rule above, the answer);
        stamp=('text', '@word') for the red stamp at the end."""
        lines = []
        for ln in a['lines']:
            label, value, op = (list(ln) + [''])[:3]
            lines.append({'label': label, 'value': value, **({'op': op} if op else {}), **({'hi': True} if op == '=' else {})})
        layer = {'layer': 'receipt', 'lines': lines}
        if a.get('stamp'):
            text, at = a['stamp'] if isinstance(a['stamp'], (list, tuple)) else (a['stamp'], None)
            layer['stamp'] = text
            if at is not None:
                layer['stampAt'] = round(max(0.0, self.at(at, t, end) - 0.2), 2)
        return self._visual(sid, t, end, a, state, n, layer, 'receipt', [x['label'] for x in lines])

    def _cash(self, sid, t, end, anchor, a, state, n):
        """Amounts as stacks of cash: items [(label, value, text)]; diff=('text', '@word') brackets the last two."""
        items = [{'label': it[0], 'value': it[1], **({'text': it[2]} if len(it) > 2 else {})} for it in a['items']]
        layer = {'layer': 'cash', 'items': items}
        if a.get('unit'):
            layer['unit'] = a['unit']
        if a.get('diff'):
            text, at = a['diff'] if isinstance(a['diff'], (list, tuple)) else (a['diff'], None)
            layer['diff'] = {'text': text, **({'at': round(max(0.0, self.at(at, t, end) - 0.2), 2)} if at is not None else {})}
        return self._visual(sid, t, end, a, state, n, layer, 'cash-stacks', [x['label'] for x in items])

    def _people(self, sid, t, end, anchor, a, state, n):
        """A percentage as 100 people (or houses): groups [(label, percent, text)], one to three."""
        groups = [{'label': g[0], 'value': g[1], **({'text': g[2]} if len(g) > 2 else {})} for g in a['groups']]
        layer = {'layer': 'people', 'groups': groups}
        if a.get('icon'):
            layer['icon'] = a['icon']
        return self._visual(sid, t, end, a, state, n, layer, 'people-grid', [g['label'] for g in groups])

    def _paycheck(self, sid, t, end, anchor, a, state, n):
        """A share of income bitten out of a paycheck: rows [(label, percent, text)]; part = what the red part is."""
        rows = [{'label': r[0], 'share': r[1], **({'text': r[2]} if len(r) > 2 else {})} for r in a['rows']]
        layer = {'layer': 'paycheck', 'rows': rows}
        if a.get('part'):
            layer['part'] = a['part']
        if a.get('bites'):
            layer['bites'] = [round(max(0.0, self.at(x, t, end) - 0.2), 2) for x in a['bites']]
        return self._visual(sid, t, end, a, state, n, layer, 'paycheck', [r['label'] for r in rows])

    def _units(self, sid, t, end, anchor, a, state, n):
        """How many units fit: rows [(label, value, text)], icon calendar/house/person/bag/coin, unit = what one icon is."""
        rows = [{'label': r[0], 'value': r[1], **({'text': r[2]} if len(r) > 2 else {})} for r in a['rows']]
        layer = {'layer': 'units', 'rows': rows, 'icon': a.get('icon', 'calendar')}
        if a.get('unit'):
            layer['unitLabel'] = a['unit']
        if a.get('max'):
            layer['max'] = a['max']
        return self._visual(sid, t, end, a, state, n, layer, 'years-of-pay', [r['label'] for r in rows])

    def _scale(self, sid, t, end, anchor, a, state, n):
        """Two counts on a balance: left/right (label, value, text, icon); verdict = the line that pops in after it tips."""
        def side(s):
            return {'label': s[0], 'value': s[1], **({'text': s[2]} if len(s) > 2 and s[2] else {}), **({'icon': s[3]} if len(s) > 3 else {})}
        layer = {'layer': 'scale', 'left': side(a['left']), 'right': side(a['right'])}
        if a.get('verdict'):
            layer['verdict'] = a['verdict']
        return self._visual(sid, t, end, a, state, n, layer, 'balance', [a['left'][0], a['right'][0]])

    def _spread(self, sid, t, end, anchor, a, state, n):
        """Estimates as pins on one number line: points [(label, value, text)], unit, min/max, bracket=('text', '@word')."""
        pts = [{'label': p[0], 'value': p[1], **({'text': p[2]} if len(p) > 2 else {})} for p in a['points']]
        layer = {'layer': 'spread', 'points': pts}
        for k in ('min', 'max', 'tick', 'unit'):
            if a.get(k) is not None:
                layer[k] = a[k]
        if a.get('bracket'):
            text, at = a['bracket'] if isinstance(a['bracket'], (list, tuple)) else (a['bracket'], None)
            layer['bracket'] = {'text': text, **({'at': round(max(0.0, self.at(at, t, end) - 0.2), 2)} if at is not None else {})}
        return self._visual(sid, t, end, a, state, n, layer, 'estimates-line', [p['label'] for p in pts])

    # ---- story panels (engine/src/layers/drama.ts) and photo panels (layers/Photos.tsx) ----
    def _word_times(self, a, t, end, key='ats'):
        return [round(max(0.0, self.at(x, t, end) - 0.2), 2) for x in a[key]] if a.get(key) else None

    def _bubble(self, sid, t, end, anchor, a, state, n):
        """A balloon inflating with each figure: steps [(label, size, value)], pop='@word' bursts it, after = the line after."""
        steps = [{'label': s[0], 'size': s[1], **({'value': s[2]} if len(s) > 2 else {})} for s in a['steps']]
        layer = {'layer': 'bubble', 'steps': steps}
        if a.get('pop'):
            layer['popAt'] = round(max(0.0, self.at(a['pop'], t, end) - 0.2), 2)
        for k, field in (('pop_text', 'popText'), ('after', 'after')):
            if a.get(k):
                layer[field] = a[k]
        return self._visual(sid, t, end, a, state, n, layer, 'bubble', [s['label'] for s in steps])

    def _ticker(self, sid, t, end, anchor, a, state, n):
        """A dark market screen: points [(label, value, text)], symbol, unit, change=('-41.1%', '@word') slams the banner."""
        pts = [{'label': str(p[0]), 'value': p[1], **({'text': p[2]} if len(p) > 2 else {})} for p in a['points']]
        layer = {'layer': 'ticker', 'points': pts, 'at': 0.2}
        for k in ('symbol', 'unit', 'min', 'max', 'title', 'source'):
            if a.get(k) is not None:
                layer[k] = a[k]
        layer.setdefault('source', SOURCE)
        if a.get('change'):
            text, at = a['change'] if isinstance(a['change'], (list, tuple)) else (a['change'], None)
            layer['change'] = text
            if at is not None:
                layer['changeAt'] = round(max(0.0, self.at(at, t, end) - 0.2), 2)
        times = self._word_times(a, t, end)
        if times:
            layer['times'] = times
        else:
            layer['dur'] = a.get('dur', round(max(2.0, (end - t) * 0.7), 2))
        return self._panel(sid, t, end, a, state, n, layer, 'host-ticker', 'full-ticker')

    def _domino(self, sid, t, end, anchor, a, state, n):
        """A chain of cause and effect: steps ['label', ...], each domino falling on its word (ats)."""
        return self._visual(sid, t, end, a, state, n, {'layer': 'domino', 'steps': a['steps']}, 'domino', a['steps'])

    def _gauge(self, sid, t, end, anchor, a, state, n):
        """A dial: zones [(to, label)], steps [(value 0 to 100, label)], the needle swinging on each word (ats)."""
        zones = [{'to': z[0], **({'label': z[1]} if len(z) > 1 else {})} for z in a['zones']]
        steps = [{'value': s[0], **({'label': s[1]} if len(s) > 1 else {})} for s in a['steps']]
        return self._visual(sid, t, end, a, state, n, {'layer': 'gauge', 'zones': zones, 'steps': steps}, 'gauge', [s.get('label', '') for s in steps])

    def _iceberg(self, sid, t, end, anchor, a, state, n):
        """What everyone sees and what they do not: above [...], below [...], dive='@word' takes the camera under."""
        layer = {'layer': 'iceberg', 'above': a['above'], 'below': a['below']}
        if a.get('dive'):
            layer['diveAt'] = round(max(0.0, self.at(a['dive'], t, end) - 0.2), 2)
        return self._visual(sid, t, end, a, state, n, layer, 'iceberg', a['above'] + a['below'])

    def _race(self, sid, t, end, anchor, a, state, n):
        """A bar chart race: frames [(period, {name: value})], prefix, suffix, top; each period lands on its word (ats)."""
        layer = {'layer': 'race', 'frames': [{'label': str(p), 'values': v} for p, v in a['frames']], 'at': 0.2}
        for k in ('prefix', 'suffix', 'top', 'title', 'source'):
            if a.get(k) is not None:
                layer[k] = a[k]
        layer.setdefault('source', SOURCE)
        times = self._word_times(a, t, end)
        if times:
            layer['times'] = times
        else:
            layer['dur'] = a.get('dur', round(max(2.0, (end - t) * 0.8), 2))
        return self._panel(sid, t, end, a, state, n, layer, 'host-race', 'full-race')

    def _stairs(self, sid, t, end, anchor, a, state, n):
        """A little figure climbing (or falling, down=True): steps [(label, value)], a step per word (ats)."""
        steps = [{'label': str(s[0]), **({'value': s[1]} if len(s) > 1 else {})} for s in a['steps']]
        layer = {'layer': 'stairs', 'steps': steps}
        if a.get('down'):
            layer['down'] = True
        return self._visual(sid, t, end, a, state, n, layer, 'stairs', [s['label'] for s in steps])

    def _pile(self, sid, t, end, anchor, a, state, n):
        """Photos tossed on a desk, one per beat, always whole: photos ['file' or ('file', 'label')], ats, desk wood or dark."""
        photos = []
        for p in a['photos']:
            f, label = (p, None) if isinstance(p, str) else p
            photos.append({'file': self.fit(f, 'full'), **({'label': label} if label else {})})
        layer = {'layer': 'pile', 'photos': photos, 'at': 0.0}
        for k in ('title', 'desk'):
            if a.get(k):
                layer[k] = a[k]
        times = self._word_times(a, t, end)
        layer['times'] = times or [round(0.1 + (end - t - 0.8) * i / max(1, len(photos)), 2) for i in range(len(photos))]
        s = self._panel(sid, t, end, {**a, 'full': a.get('full', True)}, state, n, layer, 'host-photo-pile', 'full-photo-pile')
        return s

    def _board(self, sid, t, end, anchor, a, state, n):
        """A cork evidence board: items ['note text' or ('file.jpg', 'label')], links [(from, to, label)], ats = one per item,
        link_ats = one per link; the red string draws on its word."""
        items = []
        for it in a['items']:
            if isinstance(it, str):
                items.append({'text': it})
            else:
                items.append({'file': self.fit(it[0], 'full'), **({'text': it[1]} if len(it) > 1 and it[1] else {})})
        links = [{'from': k[0], 'to': k[1], **({'label': k[2]} if len(k) > 2 else {})} for k in a.get('links', [])]
        layer = {'layer': 'board', 'items': items, 'links': links, 'at': 0.0}
        if a.get('title'):
            layer['title'] = a['title']
        times = self._word_times(a, t, end)
        if times:
            layer['times'] = times
        times = self._word_times(a, t, end, 'link_ats')
        if times:
            layer['linkTimes'] = times
        return self._panel(sid, t, end, {**a, 'full': a.get('full', True)}, state, n, layer, 'host-evidence-board', 'full-evidence-board')

    def _jenga(self, sid, t, end, anchor, a, state, n):
        """A tower: blocks ['bottom block', ..., 'top'], a block per word (ats); tremble, fall = '@word'; pull = index, pull_at."""
        layer = {'layer': 'jenga', 'blocks': a['blocks']}
        for k, field in (('tremble', 'trembleAt'), ('fall', 'fallAt'), ('pull_at', 'pullAt')):
            if a.get(k) is not None:
                layer[field] = round(max(0.0, self.at(a[k], t, end) - 0.2), 2)
        for k in ('pull', 'after'):
            if a.get(k) is not None:
                layer[k] = a[k]
        return self._visual(sid, t, end, a, state, n, layer, 'jenga', a['blocks'])

    def _nest(self, sid, t, end, anchor, a, state, n):
        """A small amount inside a huge one, true to scale: small, big (label, value, text); verdict; ats: small lands, camera pulls back."""
        def part(p):
            return {'label': p[0], 'value': p[1], **({'text': p[2]} if len(p) > 2 else {})}
        layer = {'layer': 'nest', 'small': part(a['small']), 'big': part(a['big'])}
        if a.get('verdict'):
            layer['verdict'] = a['verdict']
        return self._visual(sid, t, end, a, state, n, layer, 'nest', [a['small'][0], a['big'][0]])

    def _donut(self, sid, t, end, anchor, a, state, n):
        """A share as a ring: items [(label, percent, text)], one to three."""
        items = [{'label': i[0], 'value': i[1], **({'text': i[2]} if len(i) > 2 else {})} for i in a['items']]
        return self._visual(sid, t, end, a, state, n, {'layer': 'donut', 'items': items}, 'donut', [i['label'] for i in items])

    def _funnel(self, sid, t, end, anchor, a, state, n):
        """A crowd pouring through: stages ['top', ..., 'what comes out'], one per word (ats)."""
        return self._visual(sid, t, end, a, state, n, {'layer': 'funnel', 'stages': a['stages']}, 'funnel', a['stages'])

    def _loop(self, sid, t, end, anchor, a, state, n):
        """A flywheel: steps ['...', ...], center = the word in the middle, one step per word (ats)."""
        layer = {'layer': 'loop', 'steps': a['steps']}
        if a.get('center'):
            layer['center'] = a['center']
        return self._visual(sid, t, end, a, state, n, layer, 'loop', a['steps'])

    def _burn(self, sid, t, end, anchor, a, state, n):
        """Cash on fire: items [(label, amount, text)], one per word (ats)."""
        items = [{'label': i[0], 'value': i[1], **({'text': i[2]} if len(i) > 2 else {})} for i in a['items']]
        return self._visual(sid, t, end, a, state, n, {'layer': 'burn', 'items': items}, 'burn', [i['label'] for i in items])

    def _flip(self, sid, t, end, anchor, a, state, n):
        """A card that turns over on a word: front (text, kicker), back (text, kicker), at = '@word'."""
        def face(p):
            return {'text': p[0], **({'kicker': p[1]} if len(p) > 1 else {})}
        layer = {'layer': 'flip', 'front': face(a['front']), 'back': face(a['back']), 'at': 0.1, 'flipAt': round(max(0.4, self.at(a.get('at'), t, end, 2.5) - 0.3), 2)}
        for k in ('title', 'source'):
            if a.get(k):
                layer[k] = a[k]
        return self._panel(sid, t, end, a, state, n, layer, 'host-flip-card', 'full-flip-card')

    def _alerts(self, sid, t, end, anchor, a, state, n):
        """A phone with notifications: items [(from, text)], one per word (ats); documented wording only."""
        items = [{'from': i[0], 'text': i[1]} for i in a['items']]
        return self._visual(sid, t, end, a, state, n, {'layer': 'alerts', 'items': items}, 'phone-alerts', [i['text'] for i in items])

    def _press(self, sid, t, end, anchor, a, state, n):
        """A newspaper spinning up to the camera: pages [(paper, headline, date)]; a real headline, word for word."""
        pages = [{'paper': p[0], 'text': p[1], **({'date': p[2]} if len(p) > 2 else {})} for p in a['pages']]
        layer = {'layer': 'press', 'pages': pages, 'at': 0.0, 'times': self._word_times(a, t, end) or [round(0.05 + 1.6 * i, 2) for i in range(len(pages))]}
        return self._panel(sid, t, end, {**a, 'full': a.get('full', True)}, state, n, layer, 'host-spinning-paper', 'full-spinning-paper')

    def _scorecard(self, sid, t, end, anchor, a, state, n):
        """A table that fills in as the video goes: columns (a, b), rows [(label, left, right)], from_row = first new row,
        ats = left then right cell of each new row."""
        rows = [{'label': r[0], **({'left': r[1]} if len(r) > 1 and r[1] else {}), **({'right': r[2]} if len(r) > 2 and r[2] else {})} for r in a['rows']]
        layer = {'layer': 'scorecard', 'columns': list(a['columns']), 'rows': rows}
        if a.get('from_row'):
            layer['from'] = a['from_row']
        return self._visual(sid, t, end, a, state, n, layer, 'scorecard', [x for r in rows[a.get('from_row', 0):] for x in (r.get('left', ''), r.get('right', ''))])

    def _endcard(self, sid, t, end, anchor, a, state, n):
        """The last 5 to 20 s: frames where YouTube's end-screen video and subscribe button go, with Paige beside them."""
        layer = {'layer': 'endcard', 'at': 0.0}
        for k in ('title', 'next'):
            if a.get(k):
                layer[k] = a[k]
        keys = [{'at': 0.3, 'pose': 'point'}, {'at': max(0.4, (end - t) * 0.6), 'pose': 'present'}]
        performance={'pose':'wave'} if self.meta.get('hostArt')=='original' else {'keys':keys}
        s = {'layout': 'full', 'template': 'full-end-card', 'layers': [layer], 'host': {'side': 'left', 'at': 0.1, 'x': 340, 'scale': 2.0, **performance}}
        b = self.bg(state, a.get('f'), blur=10, dim=0.2)
        if b:
            s['background'] = b
        return s

    def _tug(self, sid, t, end, anchor, a, state, n):
        """A tug of war: left, right (team names), steps [(pos -1 to 1, label)], the flag moving on each word (ats)."""
        steps = [{'pos': s[0], **({'label': s[1]} if len(s) > 1 else {})} for s in a['steps']]
        return self._visual(sid, t, end, a, state, n, {'layer': 'tug', 'left': a['left'], 'right': a['right'], 'steps': steps}, 'tug-of-war', [s.get('label', '') for s in steps])

    # ---- election panels (Video 12, 6 Nov 2026): engine/src/layers/Election.tsx ----
    def _flipmap_file(self, name):
        """Copy a flipmap file (the base map or a state mask) from library/flipmap into the project, logged as CC0."""
        import shutil
        src = ROOT / 'library' / 'flipmap' / f'{name}.png'
        if not src.exists():
            raise SystemExit(f'flipmap: no state "{name}" in library/flipmap (add its seed to agents/flipmap/make_states.py)')
        rel = f'assets/flipmap/{name}.png'
        dst = self.dir / rel
        if not dst.exists():
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst)
        log = assets_index.load(self.name)['assets']
        if not any(x['file'] == rel for x in log):
            assets_index.add(self.name, {'file': rel, 'kind': 'image', 'title': f'US map: {name}', 'shows': f'{name.replace("_", " ")} on the blank US states map',
                                         'source': 'https://commons.wikimedia.org/wiki/File:Blank_US_Map_(states_only).svg', 'license': 'cc0', 'credit': '',
                                         'by': 'agents/flipmap/make_states.py'})
        return rel

    def _flipmap(self, sid, t, end, anchor, a, state, n):
        """A US map; states pour into colour on their words: states [(state, label, color)] (state as in library/flipmap,
        color 'blue' or 'red' or a hex), ats (one per state), clock [text per state] for a running clock, title."""
        info = json.loads((ROOT / 'library' / 'flipmap' / 'states.json').read_text(encoding='utf-8'))['states']
        colors = {'blue': '#2a5bd7', 'red': '#d23b3b'}
        states = []
        for st in a['states']:
            name = st[0]
            if name not in info:
                raise SystemExit(f'flipmap: unknown state {name}')
            item = {'name': name, 'mask': self._flipmap_file(name), 'seed': info[name]['seed']}
            if len(st) > 1 and st[1]:
                item['label'] = st[1]
            if len(st) > 2 and st[2]:
                item['color'] = colors.get(st[2], st[2])
            states.append(item)
        layer = {'layer': 'flipmap', 'base': self._flipmap_file('base'), 'states': states, 'at': 0.0}
        if a.get('clock'):
            layer['clock'] = list(a['clock'])
        for k in ('title', 'source'):
            if a.get(k):
                layer[k] = a[k]
        # each state starts to fill on its own word, a beat early, with no cap at the scene's end (owner, 6 Nov 2026:
        # the colours have to land on the names); a number in ats is seconds into the scene (0.05 = already filled)
        layer['times'] = [round(x, 2) if isinstance(x, (int, float)) else round(max(0.0, self.at(x, t, end) - 0.1), 2) for x in a['ats']]
        return self._panel(sid, t, end, {**a, 'full': True}, state, n, layer, 'host-flipmap', 'full-flipmap')

    def _seats(self, sid, t, end, anchor, a, state, n):
        """A hemicycle: total seats, start (blue, red), flips [(count, 'blue'|'red')] one per word in ats, line (seat count, label),
        labels (left, right), title."""
        layer = {'layer': 'seats', 'total': a['total'], 'start': {'blue': a['start'][0], 'red': a['start'][1]},
                 'flips': [{'count': f[0], 'to': f[1]} for f in a.get('flips', [])]}
        if a.get('line'):
            layer['line'] = {'at': a['line'][0], 'label': a['line'][1]}
        if a.get('labels'):
            layer['leftLabel'], layer['rightLabel'] = a['labels']
        return self._visual(sid, t, end, a, state, n, layer, 'seats', [str(f[0]) for f in a.get('flips', [])] or [str(a['total'])])

    def _called(self, sid, t, end, anchor, a, state, n):
        """PROJECTED banners: calls [(race, winner, color)], one per word in ats; clock [text per call]; title."""
        colors = {'blue': '#2a5bd7', 'red': '#d23b3b'}
        calls = [{'race': c[0], 'winner': c[1], **({'color': colors.get(c[2], c[2])} if len(c) > 2 and c[2] else {})} for c in a['calls']]
        layer = {'layer': 'called', 'calls': calls}
        if a.get('clock'):
            layer['clock'] = list(a['clock'])
        return self._visual(sid, t, end, {**a, 'full': True}, state, n, layer, 'called', [c['race'] for c in calls])

    def _post(self, sid, t, end, anchor, a, state, n):
        """A social post card or a phone call card (kind='call'): name, handle, text typed on between ats[0] and ats[-1]; note."""
        layer = {'layer': 'post', 'name': a['name'], 'text': a['text']}
        for k in ('handle', 'kind', 'note'):
            if a.get(k):
                layer[k] = a[k]
        return self._visual(sid, t, end, {**a, 'full': a.get('full', True)}, state, n, layer, 'post', [a['text'][:20]])

    def _map(self, sid, t, end, anchor, a, state, n):
        """2D painted map: center, width (degrees of longitude), optionally to/to_width to move; pins [(place, label, at, icon)];
        routes [(from, to, at, dur)] drawn dashed; highlight [(countries, at)]; full=True for the whole frame."""
        view = {'from': {'center': a['center'], 'width': a['width']}}
        if a.get('to'):
            view = {'from': view['from'], 'to': {'center': a['to'], 'width': a.get('to_width', a['width'])}, 'at': 0.3, 'dur': min(3.0, (end - t) * 0.6)}
        layer = {'layer': 'map', 'view': view}
        if a.get('pins'):
            layer['pins'] = [{'place': p[0], **({'label': p[1]} if len(p) > 1 and p[1] else {}), 'at': self.at(p[2] if len(p) > 2 else None, t, end, 0.6),
                              **({'icon': p[3]} if len(p) > 3 else {})} for p in a['pins']]
        if a.get('routes'):
            layer['routes'] = [{'from': r[0], 'to': r[1], **({'via': r[4]} if len(r) > 4 else {}), 'at': self.at(r[2] if len(r) > 2 else None, t, end, 0.5),
                                'dur': r[3] if len(r) > 3 else 2.0, 'dashed': True} for r in a['routes']]
        if a.get('highlight'):
            layer['highlight'] = [{'countries': h[0], 'at': self.at(h[1] if len(h) > 1 else None, t, end, 0.8)} for h in a['highlight']]
        return self._panel(sid, t, end, a, state, n, layer, 'host-map-battle', 'full-map-campaign')
