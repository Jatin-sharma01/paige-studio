"""Edit audit: does the cut hold a viewer? Reads scenes.json (no render, a few seconds) and writes review/edit_audit.md with a verdict,
so the owner reads one page instead of watching every shot.

    python agents/builder/editaudit.py <project>        (or: npm run editaudit <project>)

Checks (thresholds are the owner's rules of 7 Nov 2026: not too many plain pictures, variety, no long static shots, globes on the spoken word):
  H1  plain picture shots (full-broll-image) take over 18% of the running time
  H2  the same look three shots in a row (plain pictures, Paige boards, typed pages, prints)
  H3  a picture-only shot (print, plain, Paige beside a picture) held over 8 s
  H4  a globe over 10 s long
  H5  a stretch of 40 s or more with no panel, kinetic page, footage or globe (nothing but pictures)
  H6  the same picture file used more than 3 times
  H7  loud transitions: more than one in 12 shots, or the first 95 s with a picture in a frame
  H8  sync audit stand-in pictures (W1) over 25 or any E1/E2 error
Exit code 1 if any FAIL.
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PICTURE = {'full-broll-image', 'host-painting', 'stage-paper-print'}
LOUD = {'wipe', 'whip', 'zoom', 'flash', 'push', 'slam', 'film', 'tear', 'pixel', 'glitch', 'paint', 'bucket', 'shutter', 'scribble', 'doors'}
LOOK = {'full-broll-image': 'plain picture', 'host-painting': 'Paige board', 'stage-paper-print': 'print on desk'}  # typed pages may follow each other (owner, 8 Nov 2026: no Paige-only filler shots)


def pic_of(s):
    for l in (s.get('layers') or []) + (s.get('screen') or []):
        if l.get('layer') == 'image':
            return l.get('file')
    for c in s.get('cutouts') or []:
        return c.get('file')
    return None


def main(project):
    proj = ROOT / 'projects' / project
    sc = json.loads((proj / 'scenes.json').read_text(encoding='utf-8'))['scenes']
    total = sc[-1]['end']
    dur = lambda s: s['end'] - s['start']
    out, fails, warns = [], [], []

    plain = sum(dur(s) for s in sc if s['template'] == 'full-broll-image')
    share = plain / total
    (fails if share > 0.18 else out).append(f'H1 plain pictures: {share:.0%} of the time ({plain / 60:.1f} min)' + (' (limit 18%)' if share > 0.18 else ''))

    runs, run = [], [sc[0]]
    for s in sc[1:]:
        if s['template'] == run[-1]['template'] and s['template'] in LOOK:
            run.append(s)
        else:
            if len(run) >= 3:
                runs.append(run)
            run = [s]
    if len(run) >= 3:
        runs.append(run)
    if runs:
        fails.append(f'H2 {len(runs)} runs of the same look three or more times: ' + '; '.join(f"{r[0]['id']} to {r[-1]['id']} ({LOOK[r[0]['template']]} x{len(r)})" for r in runs[:8]))
    else:
        out.append('H2 no look repeats three times in a row')

    longp = [s for s in sc if s['template'] in PICTURE and dur(s) > 8]
    (fails if longp else out).append(f'H3 picture shots over 8 s: {len(longp)}' + (' (' + ', '.join(f"{s['id']} {dur(s):.0f}s" for s in longp[:12]) + ')' if longp else ''))

    glob = [s for s in sc if s['template'] == 'full-globe-map' and dur(s) > 10]
    (fails if glob else out).append(f'H4 globes over 10 s: {len(glob)}' + (' (' + ', '.join(f"{s['id']} {dur(s):.0f}s" for s in glob) + ')' if glob else ''))

    active = lambda s: s['template'] not in PICTURE
    gaps, last = [], 0.0
    for s in sc:
        if active(s) and s['template'] != 'full-chapter-card':
            if s['start'] - last >= 40:
                gaps.append((last, s['start']))
            last = s['end']
    if total - last >= 40:
        gaps.append((last, total))
    (fails if gaps else out).append(f'H5 stretches of 40 s or more with only pictures: {len(gaps)}' + (' (' + ', '.join(f'{a / 60:.0f}:{a % 60:02.0f}' for a, _ in gaps[:10]) + ')' if gaps else ''))

    use = Counter(f for f in (pic_of(s) for s in sc) if f)
    many = [f"{Path(f).stem.rsplit('_', 1)[0]} x{n}" for f, n in use.items() if n > 3]
    (warns if many else out).append(f'H6 pictures used more than 3 times: {len(many)}' + (' (' + ', '.join(many[:8]) + ')' if many else ''))

    loud = [s for s in sc if s.get('transition') in LOUD]
    early_frame = [s['id'] for s in sc if s['start'] < 95 and s['template'] == 'host-painting']
    msg = f'H7 loud transitions: {len(loud)} in {len(sc)} shots'
    (fails if len(loud) > len(sc) / 12 else out).append(msg)
    if early_frame:
        warns.append('H7 intro (first 95 s) has pictures inside Paige\'s board: ' + ', '.join(early_frame))

    audit = proj / 'review' / 'sync_audit.md'
    if audit.exists():
        txt = audit.read_text(encoding='utf-8')
        w1 = len(re.findall(r'\bW1:', txt))
        err = re.search(r'(\d+) errors', txt)
        e = int(err.group(1)) if err else 0
        (fails if (w1 > 25 or e) else out).append(f'H8 sync audit: {e} errors, {w1} stand-in pictures (W1)')
        by = {x['id']: x for x in sc}
        reqs = []
        for m in re.finditer(r'\*\*(s\d+)\*\* \((\d+:\d+)\) W1: picture (\S+) \("([^"]*)"', txt):
            sid, tm, pic, cap = m.groups()
            reqs.append(f"- **{sid}** at {tm}: says \"{by[sid]['note'].split(': ', 1)[-1][:110]}\"; now showing `{pic}` ({cap.strip()}). Needs: a real picture of what the sentence names, or a panel.")
        nl = chr(10)
        head = '# Stand-in pictures to replace (from the sync audit W1)' + nl + nl + 'Each line is a shot whose picture shares no name or date with the narration. Give the list to Antigravity (pictures only, real public-domain sources) or turn the shot into a panel.' + nl + nl
        (proj / 'review' / 'standin_requests.md').write_text(head + nl.join(reqs) + nl, encoding='utf-8')
    else:
        warns.append('H8 no sync audit yet: run npm run syncaudit')

    verdict = 'FAIL' if fails else ('OK WITH NOTES' if warns else 'PASS')
    lines = [f'# Edit audit: {project}', '', f'**Verdict: {verdict}.** {len(sc)} shots, {total / 60:.1f} min, average shot {total / len(sc):.1f} s.', '']
    if fails:
        lines += ['## Fix before review'] + [f'- {x}' for x in fails] + ['']
    if warns:
        lines += ['## Notes'] + [f'- {x}' for x in warns] + ['']
    lines += ['## Passed'] + [f'- {x}' for x in out] + ['']
    mix = Counter()
    for s in sc:
        mix[s['template']] += dur(s)
    lines += ['## Time by template', '', '| template | minutes | share |', '|---|---|---|'] + [f'| {k} | {v / 60:.1f} | {v / total:.0%} |' for k, v in mix.most_common()]
    (proj / 'review').mkdir(exist_ok=True)
    (proj / 'review' / 'edit_audit.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(f'edit audit: {verdict}')
    for x in fails:
        print('  FAIL', x)
    for x in warns:
        print('  note', x)
    print(f'-> {proj / "review" / "edit_audit.md"}')
    return 1 if fails else 0


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    raise SystemExit(main(sys.argv[1]))
