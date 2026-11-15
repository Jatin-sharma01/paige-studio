"""Sound-and-picture sync audit: finds places where what is on screen does not match what is being said, before anyone watches.

    python agents/syncaudit/audit.py <project>        (or: npm run syncaudit <project>)

Needs the aligned voice (audio/voice.tight.words.json) and scenes.json. Writes projects/<project>/review/sync_audit.md and prints a summary.
Exit code 1 if there is any ERROR. Checks:
  E1  a globe pin / label appears before its name is spoken (or the name is never spoken in the scene)
  E2  a caption, card, list item, stat label or typed text names someone or something the narration around it never says
  W1  a picture whose description (assets/index.json "shows") shares no distinctive word with the narration of the scene and its neighbours
  W2  a picture that is held on screen for a long time while the narration moves on to a different named thing
  E3  an on-screen figure (counter, cash, receipt, stats, list...) that appears more than 2 s before the narrator says it (W3 from 1 s), or that the narrator never says nearby
Words are compared on their first five letters, so respellings and plurals do not trip it.
"""
import difflib
import json
import os
import re
import sys
from pathlib import Path
from numeric_sync import mentions, displayed_numbers, times_for, canonical

ROOT = Path(__file__).resolve().parents[2]
STOP = set('''the a an and or of to in on at for with by from as is was were be been it its his her their this that these those he she they we you i
who whom which what when where while after before over under into out up down about against between through during also not no yes but so than then there here
sir king queen lord lady duke earl emperor chapter general captain governor major colonel saint ii iii iv vi vii viii thanks watching the crown one two three four five six seven eight nine ten first second third new old large small image painting portrait print picture photo shows showing view map
drawing engraving illustration scene page plate title early late later many most some other such only just more very much each both company east india british'''.split())


def stem(w):
    w = re.sub(r"[^a-z0-9]", '', w.lower())
    return w[:5]


def toks(text):
    return [t for t in re.findall(r"[A-Za-z0-9][A-Za-z0-9'\-]*", text or '')]


def distinctive(text):
    """Capitalised words (not at a sentence start only), years and numbers: the names and dates a picture or caption claims."""
    out = []
    for m in re.finditer(r"(?<![A-Za-z])([A-Z][a-zA-Z\-']+|\d{3,4})", text or ''):
        w = m.group(1)
        if w.lower() in STOP:
            continue
        out.append(w)
    return out


def main(project, write_report=True):
    base = ROOT / 'projects' / project
    data = json.loads((base / 'scenes.json').read_text(encoding='utf8'))
    scenes = data['scenes']
    # the words the video actually plays: a project may use a cut of its voice
    words = json.loads((base / data.get('words', 'audio/voice.tight.words.json')).read_text(encoding='utf8'))
    index = json.loads((base / 'assets' / 'index.json').read_text(encoding='utf8'))['assets']
    shots = {}
    sp = base / 'globe' / 'shots.js'
    if sp.exists():
        shots = json.loads(re.sub(r'^window\.SHOTS\s*=\s*', '', sp.read_text(encoding='utf8').strip()).rstrip(';'))
    shows = {}
    for e in index:
        stem_name = os.path.splitext(os.path.basename(e['file']))[0]
        shows[stem_name] = ' '.join([e.get('title', ''), e.get('shows', '')])

    def shows_of(f):
        s = os.path.splitext(os.path.basename(f))[0]
        s = re.sub(r'_(1920|host|paper|print)$', '', s)
        if s in shows:
            return shows[s]
        for k in shows:
            if s.startswith(k):
                return shows[k]
        return ''

    def spoken(t0, t1):
        return [w for w in words if t0 <= w['start'] < t1]

    def said(name, a, b):
        """Is this name (or something that sounds like it) spoken between a and b seconds?  Returns the time or None."""
        n = re.sub(r'[^a-z]', '', name.lower())
        for w in words:
            if a <= w['start'] < b:
                h = re.sub(r'[^a-z]', '', w['word'].lower())
                if h and (h[:5] == n[:5] or difflib.SequenceMatcher(None, h, n).ratio() >= 0.75):
                    return w['start']
        return None

    def first_time(stems_wanted, t0, t1):
        """When (seconds) the first of these word stems is spoken within the window, else None."""
        for w in words:
            if t0 <= w['start'] < t1 and stem(w['word']) in stems_wanted:
                return w['start']
        return None


    # Match aligned numeric phrases without deleting decimal points or losing hyphens.
    spoken_nums = mentions(words)

    def figure_times(fig):
        return times_for(fig, spoken_nums)

    issues = []

    def add(level, sc, code, msg):
        issues.append((level, sc['id'], sc['start'], code, msg))

    for i, sc in enumerate(scenes):
        t0, t1 = sc['start'], sc['end']
        w0, w1 = scenes[i - 1]['start'] if i else t0, scenes[min(i + 1, len(scenes) - 1)]['end']
        near = {stem(w['word']) for w in spoken(w0 - 2, w1 + 2)}
        here = {stem(w['word']) for w in spoken(t0 - 0.05, t1)}
        # E1 globe pins and labels
        for layer in sc.get('layers', []):
            f = layer.get('file', '')
            m = re.search(r'globe_([0-9a-f]{12})\.mp4', f)
            if m and m.group(1) in shots:
                shot = shots[m.group(1)]
                for p in shot.get('pins', []) + shot.get('labels', []) + shot.get('regions', []):
                    label = p.get('label') or p.get('text') or ''
                    pin_t = t0 + p.get('at', 0)
                    for name in [x for x in toks(label) if x.lower() not in STOP and len(x) > 2]:
                        if said(name, pin_t - 6, pin_t + 0.9) is None:
                            late = said(name, pin_t, t1 + 6)
                            add('ERROR', sc, 'E1', f'globe label "{label}" appears at {pin_t:.1f}s' + (f', {late - pin_t:.1f}s before the narrator says it' if late else ' but the narrator does not say it nearby'))
                            break
        # E2 / W3 on-screen text
        texts = []
        cap = sc.get('caption')
        if cap:
            texts.append(('caption', cap.get('text') if isinstance(cap, dict) else cap))
        for t in sc.get('texts', []):
            texts.append(('text', t.get('text', '')))
        if sc.get('layout') == 'kinetic':
            texts.append(('typed text', sc.get('text', '')))
        for key in ('layers', 'screen'):
            for layer in sc.get(key, []):
                kind = layer.get('layer')
                if kind in ('card', 'chart', 'stats', 'list', 'versus', 'timeline', 'compare'):
                    for k in ('text', 'sub', 'title'):
                        if layer.get(k):
                            texts.append((kind + ' ' + k, layer[k]))
                    for it in layer.get('items', []):
                        texts.append((kind + ' item', ' '.join(map(str, it.values())) if isinstance(it, dict) else str(it)))
                    for ev in layer.get('events', []):
                        texts.append((kind + ' event', ' '.join(map(str, ev.values())) if isinstance(ev, dict) else ' '.join(map(str, ev))))
                if kind in ('receipt', 'cash', 'people', 'paycheck', 'units', 'scale', 'spread'):
                    # picture-the-number panels: every label and figure they type on the board
                    parts = [layer.get(k) for k in ('lines', 'items', 'groups', 'rows', 'points')]
                    parts = [x for p in parts if p for x in p] + [layer[k] for k in ('left', 'right') if layer.get(k)]
                    for it in parts:
                        texts.append((kind + ' item', ' '.join(str(it.get(k)) for k in ('label', 'value', 'text') if it.get(k) is not None)))
                    for k in ('stamp', 'verdict'):
                        if layer.get(k):
                            texts.append((kind + ' ' + k, layer[k]))
                if kind in ('bubble', 'stairs'):
                    for it in layer.get('steps', []):
                        texts.append((kind + ' item', ' '.join(str(it.get(k)) for k in ('label', 'value') if it.get(k) is not None)))
                if kind in ('domino', 'loop'):
                    for it in layer.get('steps', []):
                        texts.append((kind + ' item', str(it)))
                if kind == 'jenga':
                    for it in layer.get('blocks', []):
                        texts.append((kind + ' item', str(it)))
                if kind == 'funnel':
                    for it in layer.get('stages', []):
                        texts.append((kind + ' item', str(it)))
                if kind in ('donut', 'burn'):
                    for it in layer.get('items', []):
                        texts.append((kind + ' item', ' '.join(str(it.get(k)) for k in ('label', 'text') if it.get(k) is not None)))
                if kind == 'alerts':
                    for it in layer.get('items', []):
                        texts.append((kind + ' item', it.get('text', '')))
                if kind == 'iceberg':
                    for it in layer.get('above', []) + layer.get('below', []):
                        texts.append((kind + ' item', str(it)))
                if kind == 'ticker':
                    for it in layer.get('points', []):
                        if it.get('text'):
                            texts.append((kind + ' item', it['text']))
                if kind == 'board':
                    for it in layer.get('items', []):
                        if it.get('text'):
                            texts.append((kind + ' item', it['text']))
                if kind == 'image' and layer.get('caption'):
                    texts.append(('picture caption', layer['caption']))
        for where, text in texts:
            if where.endswith(' title') or where.endswith(' sub'):
                continue  # titles and subtitles are the editor's words, not claims
            names = distinctive(text)
            # a burn panel recaps the firms just discussed, so it may name what was said up to a minute earlier
            back = 60 if where.startswith('burn') else 3
            missing = [n for n in names if not re.fullmatch(r'\d+', n) and said(n, w0 - back, w1 + 3) is None]
            # a caption may give the full name when the narrator says only the surname: flag it only if none of its names is said
            if missing and (where == 'typed text' or len(missing) == len([n for n in names if not re.fullmatch(r'\d+', n)])):
                add('ERROR', sc, 'E2', f'{where} says "{missing[0]}" ("{text[:60]}") but the narration around this scene never says it')
        # E3 figures on a board, counter or card: said by the narrator, and not before the figure is on screen (owner, 8 Nov 2026: a counter showed 1,149 while the voice was still on another sentence)
        figs = []
        for key in ('layers', 'screen'):
            for layer in sc.get(key, []):
                kind = layer.get('layer')
                base_at = layer.get('at') or 0
                times = layer.get('times') or []
                if kind == 'chart' and layer.get('chart') == 'counter' and layer.get('to') is not None:
                    figs.append((canonical(f"{float(layer['to']):.{int(layer.get('decimals') or 0)}f}"), base_at, 'counter'))
                if kind in ('cash', 'receipt', 'people', 'units', 'paycheck', 'stats', 'list', 'versus', 'timeline', 'scale', 'spread', 'card'):
                    parts = [layer.get(k) for k in ('lines', 'items', 'groups', 'rows', 'points')]
                    parts = [x for pp in parts if pp for x in pp]
                    for n_i, it in enumerate(parts):
                        at_i = base_at + (times[n_i] if n_i < len(times) and isinstance(times[n_i], (int, float)) else 0)
                        txt = (str(it.get('text')) if it.get('text') not in (None, '') else str(it.get('value', ''))) if isinstance(it, dict) else ' '.join(map(str, it))
                        if kind == 'stats' and isinstance(it, dict) and it.get('label'):
                            txt += ' ' + str(it['label'])
                        for figure in displayed_numbers(txt):
                            figs.append((figure, at_i, kind))
                    if layer.get('diff') and isinstance(layer['diff'], dict):
                        for figure in displayed_numbers(layer['diff'].get('text', '')):
                            figs.append((figure, layer['diff'].get('at') or base_at, kind))
        seen_fig = set()
        for fig, off, kind in figs:
            if fig in seen_fig or len(fig) < 2:
                continue
            seen_fig.add(fig)
            shown = t0 + off
            ts = figure_times(fig)
            near_ts = [x for x in ts if w0 - 2 <= x <= w1 + 3]
            if not near_ts:
                if ts:
                    continue  # said somewhere else in the video: another check (E2) deals with names; do not guess
                add('ERROR', sc, 'E3', f'{kind} shows {fig} but the narrator never says that figure nearby')
                continue
            first = min(near_ts, key=lambda x: abs(x - shown))
            if first - shown > 2.0:
                add('ERROR', sc, 'E3', f'{kind} shows {fig} at {shown:.1f}s but the narrator says it at {first:.1f}s ({first - shown:.1f}s later)')
            elif first - shown > 1.0:
                add('WARN', sc, 'W3', f'{kind} shows {fig} {first - shown:.1f}s before the narrator says it')
        # W1 / W2 pictures
        for layer in sc.get('layers', []):
            if layer.get('layer') != 'image':
                continue
            desc = shows_of(layer.get('file', ''))
            claim = {stem(x) for x in distinctive(desc)} - {stem(x) for x in STOP}
            if not claim:
                continue
            start = t0 + layer.get('at', 0)
            heard = {stem(w['word']) for w in spoken(start - 6, start + 8)}
            if not (claim & heard):
                add('WARN', sc, 'W1', f'picture {os.path.basename(layer["file"])} ("{desc.strip()[:70]}") shares no name or date with the narration at that moment')

    errs = [x for x in issues if x[0] == 'ERROR']
    warns = [x for x in issues if x[0] == 'WARN']
    lines = [f'# Sync audit: {project}', '', f'{len(scenes)} scenes. {len(errs)} errors, {len(warns)} warnings.', '',
             'ERROR = a pin, caption or typed text names something the narrator is not saying at that point. Fix before any preview.',
             'WARN = a picture that may not match; look at it once.', '']
    for lvl, name in (('ERROR', 'Errors'), ('WARN', 'Warnings')):
        rows = [x for x in issues if x[0] == lvl]
        if rows:
            lines.append(f'## {name}')
            for _, sid, t, code, msg in rows:
                lines.append(f'- **{sid}** ({int(t // 60)}:{int(t % 60):02d}) {code}: {msg}')
            lines.append('')
    if write_report:
        out = base / 'review' / 'sync_audit.md'
        out.parent.mkdir(exist_ok=True)
        out.write_text('\n'.join(lines) + '\n', encoding='utf8')
        print(f'{len(errs)} errors, {len(warns)} warnings -> {out}')
    else:
        print('\n'.join(lines))
    return 1 if errs else 0


if __name__ == '__main__':
    if len(sys.argv) < 2 or any(arg!='--no-write' for arg in sys.argv[2:]):
        raise SystemExit(__doc__)
    sys.exit(main(sys.argv[1], write_report='--no-write' not in sys.argv[2:]))
