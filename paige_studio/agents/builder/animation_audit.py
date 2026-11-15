"""Describe authored motion and duration; never infer quality or retention from it.

python agents/builder/animation_audit.py obama_bailout
Writes review/animation_audit.md; does not change scenes or sign-offs.
"""
import argparse
import hashlib
import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def duration(scene):
    return max(0.0, float(scene['end']) - float(scene['start']))


def characters(scene):
    cast = list(scene.get('characters') or [])
    if scene.get('layout') == 'host' or scene.get('host') is not None:
        cast.append(scene.get('host') or {})
    return cast


def motion_events(character, length):
    """Count explicit changes, excluding repeat poses and keys outside the shot.

    These are authoring signals, not measured moving pixels. Mouth/idle motion,
    board animation and transitions are deliberately outside this count.
    """
    state = {key: character.get(key) for key in
             ('pose', 'x', 'facing', 'hold', 'mouth', 'eyes', 'brows')}
    events = 0
    for key in sorted(character.get('keys') or [], key=lambda k: k.get('at', 0)):
        if not 0 <= key.get('at', 0) < length:
            continue
        changed = False
        for field in state:
            if field in key and key[field] != state[field]:
                state[field] = key[field]
                changed = True
        if key.get('gesture') not in (None, 'none') or key.get('jump', 0):
            changed = True
        events += int(changed)
    return events


def summarize(scenes):
    groups = defaultdict(lambda: [0, 0.0])
    undirected = []
    longest = []
    for scene in scenes:
        length = duration(scene)
        name = scene.get('template') or scene.get('layout', 'unknown')
        groups[name][0] += 1
        groups[name][1] += length
        cast = characters(scene)
        count = sum(motion_events(c, length) for c in cast)
        if scene.get('layout') == 'stage' and cast and count == 0:
            undirected.append(scene)
        if length >= 12:
            longest.append((scene, count, len(cast)))
    return groups, undirected, sorted(longest, key=lambda row: -duration(row[0]))


def report(data, digest):
    scenes = data['scenes']
    total = sum(duration(s) for s in scenes)
    groups, undirected, longest = summarize(scenes)
    lines = ['# Animation authoring audit', '',
             f'Scenes SHA-256: `{digest}`', '',
             f'{len(scenes)} scenes; summed scene duration {total:.2f} seconds.', '',
             'This is a planning diagnostic, not a quality score or retention prediction. '
             'Shares use summed scene duration; run the standard checker for gaps/overlaps. '
             'A character, camera or text key does not prove a useful visual explanation.', '',
             '| Template | Scenes | Seconds | Time share |',
             '|---|---:|---:|---:|']
    for name, (count, seconds) in sorted(groups.items(), key=lambda item: -item[1][1]):
        lines.append(f'| {name} | {count} | {seconds:.1f} | {seconds / total:.1%} |'
                     if total else f'| {name} | {count} | 0 | 0% |')
    lines += ['', '## Stage shots with no explicit character change', '',
              f'{len(undirected)} shots; {sum(duration(s) for s in undirected):.1f} seconds. '
              'Automatic idle/lip sync, camera movement, text and props may still animate. '
              'Review whether the cast acts on the idea being narrated.', '']
    lines += [f'- {s["id"]}: {s["start"]:.2f}-{s["end"]:.2f}s, {duration(s):.2f}s'
              for s in undirected]
    lines += ['', '## Long shots to inspect', '',
              'Twelve seconds is a diagnostic filter, not a new production rule. '
              'Listed events count changes per character, so simultaneous changes can count twice.', '',
              '| Scene | Start | Duration | Template | Characters | Authored character events |',
              '|---|---:|---:|---|---:|---:|']
    for s, events, count in longest:
        lines.append(f'| {s["id"]} | {s["start"]:.2f} | {duration(s):.2f} | '
                     f'{s.get("template", s.get("layout"))} | {count} | {events} |')
    return '\n'.join(lines) + '\n'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('project')
    args = parser.parse_args()
    project = (ROOT / 'projects' / args.project).resolve()
    if project.parent != (ROOT / 'projects').resolve():
        parser.error('Use one project folder name.')
    source = (project / 'scenes.json').read_bytes()
    data = json.loads(source)
    output = project / 'review' / 'animation_audit.md'
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(report(data, hashlib.sha256(source).hexdigest()), encoding='utf-8')
    print(f'Wrote {output}')


if __name__ == '__main__':
    main()
