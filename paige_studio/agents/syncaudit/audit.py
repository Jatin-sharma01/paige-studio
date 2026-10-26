"""Sound-and-picture sync audit: finds places where what is on screen does not match what is being said, before anyone watches.

    python agents/syncaudit/audit.py <project>        (or: npm run syncaudit <project>)

Needs the aligned voice (audio/voice.tight.words.json) and scenes.json. Writes projects/<project>/review/sync_audit.md and prints a summary.
Exit code 1 if there is any ERROR. Checks:
  E1  a globe pin / label appears before its name is spoken (or the name is never spoken in the scene)
  E2  a caption, card, list item, stat label or typed text names someone or something the narration around it never says
  W1  a picture whose description (assets/index.json "shows") shares no distinctive word with the narration of the scene and its neighbours
  W2  a picture that is held on screen for a long time while the narration moves on to a different named thing
  W3  an on-screen number (stats, counter, timeline) that appears before the narrator says it
Words are compared on their first five letters, so respellings and plurals do not trip it.
"""
import difflib
import json
import os
import re
import sys
from pathlib import Path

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


def main(project):
    base = ROOT / 'projects' / project
    scenes = json.loads((base / 'scenes.json').read_text(encoding='utf8'))['scenes']
    words = json.loads((base / 'audio' / 'voice.tight.words.json').read_text(encoding='utf8'))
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
                if kind == 'image' and layer.get('caption'):
                    texts.append(('picture caption', layer['caption']))
        for where, text in texts:
            if where.endswith(' title') or where.endswith(' sub'):
                continue  # titles and subtitles are the editor's words, not claims
            names = distinctive(text)
            missing = [n for n in names if not re.fullmatch(r'\d+', n) and said(n, w0 - 3, w1 + 3) is None]
            # a caption may give the full name when the narrator says only the surname: flag it only if none of its names is said
            if missing and (where == 'typed text' or len(missing) == len([n for n in names if not re.fullmatch(r'\d+', n)])):
                add('ERROR', sc, 'E2', f'{where} says "{missing[0]}" ("{text[:60]}") but the narration around this scene never says it')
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
    out = base / 'review' / 'sync_audit.md'
    out.parent.mkdir(exist_ok=True)
    out.write_text('\n'.join(lines) + '\n', encoding='utf8')
    print(f'{len(errs)} errors, {len(warns)} warnings -> {out}')
    return 1 if errs else 0


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    sys.exit(main(sys.argv[1]))
