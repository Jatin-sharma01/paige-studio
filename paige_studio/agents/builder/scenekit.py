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
  chapter   chapter card, then a picture:                  n, title, f
Every scene can also take note (else the sentence) and cap (a lower caption).
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
for sub in ('prep', 'shared', 'globe'):
    sys.path.insert(0, str(ROOT / 'agents' / sub))
import assets_index  # noqa: E402
import globe  # noqa: E402
import prep  # noqa: E402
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
        self.meta = {k: old[k] for k in ('title', 'audio', 'words', 'places') if k in old}
        self.meta.setdefault('audio', 'audio/voice.tight.wav')
        self.meta.setdefault('words', 'audio/voice.tight.words.json')
        self.words = json.loads((self.dir / self.meta['words']).read_text(encoding='utf-8'))
        self.sents = sentences(self.words)
        self.end = round(self.words[-1]['end'] + 0.6, 3)
        self.rows, self.globes, self._fit, self._moves = [], [], {}, 0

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
        starts = [t for t, _ in timed if t is not None]
        if starts != sorted(starts) or len(set(starts)) != len(starts):
            bad = [(a, b) for a, b in zip(starts, starts[1:]) if b <= a]
            raise SystemExit(f'Rows out of order or on the same word: {bad[:5]}')
        if starts[0] != 0:
            raise SystemExit('The first row must start on sentence 0')
        scenes, n, nxt = [], 0, iter(starts[1:] + [self.end])
        for t, row in timed:
            if t is None:
                state[row[0]] = row[1]
                continue
            end = next(nxt)
            n += 1
            anchor, kind, args = row[0], row[1], dict(row[2]) if len(row) > 2 else {}
            sid = f's{n:03d}'
            base = {'id': sid, 'start': t, 'end': end, 'note': args.pop('note', None) or f'{kind}: {self.text_of(anchor)[:90]}'}
            body = getattr(self, f'_{kind}')(sid, t, end, anchor, args, state, n)
            cap = args.get('cap')
            if cap and 'caption' not in body:
                body['caption'] = {'text': cap, 'at': 0.3}
            scenes.append({**base, **body})
        return scenes

    def write(self):
        scenes = self.build()
        out = {'title': self.meta.get('title'), 'channel': 'paige', 'audio': self.meta['audio'], 'words': self.meta['words']}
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
        self.scenes_path.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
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
    def host_keys(self, n, dur, state, extra=()):
        pair = (SERIOUS if state['mood'] == 'serious' else POSES)[n % (len(SERIOUS) if state['mood'] == 'serious' else len(POSES))]
        keys = [{'at': 0.3, 'pose': pair[0]}]
        if dur > 3.2:
            keys.append({'at': round(min(dur - 1.0, max(1.6, dur * 0.48)), 2), 'pose': pair[1], **({'brows': 'raised'} if n % 3 == 0 and state['mood'] != 'serious' else {})})
        return {'keys': sorted(keys + list(extra), key=lambda k: k['at'])}

    def bg(self, state, f=None, blur=None, dim=None):
        f = f or state['bg']
        if not f:
            return None
        b = {'image': self.fit(f, 'full')}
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
        return {'layout': 'kinetic', 'template': 'kinetic-hook', 'text': text, **({'emphasis': a['em']} if a.get('em') else {})}

    def _image(self, sid, t, end, anchor, a, state, n):
        files = a['f'] if isinstance(a['f'], list) else [a['f']]
        ats = a.get('ats') or [round((end - t) * i / len(files), 2) for i in range(len(files))]
        layers = [self.whole(f, 'full', self.at(x, t, end) if i else None) for i, (f, x) in enumerate(zip(files, ats))]
        s = {'layout': 'full', 'template': 'full-broll-image', 'layers': layers,
             'background': {'image': self.fit(files[0], 'full'), 'blur': 28, 'dim': 0.35}}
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
                 'dur': dur, 'at': round(max(0.2, land - dur), 2), 'source': a.get('source', SOURCE)}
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
        for k in ('start', 'pitch', 'bearing'):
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
        if a.get('texts'):
            # on the side Paige faces, so she looks at what she is explaining
            s['texts'] = [{'text': x, 'x': 1540, 'y': 300 + 150 * i, 'box': True, 'at': self.at(at, t, end)} for i, (x, at) in enumerate(a['texts'])]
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
        return {'layout': 'full', 'template': 'full-chapter-card',
                'layers': [{'layer': 'card', 'text': f"Chapter {a['n']}", 'sub': a['title'], 'size': 120},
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
        layer['times'] = self._item_times([l for _, l in a['items']], t, end, lead=1.1)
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
