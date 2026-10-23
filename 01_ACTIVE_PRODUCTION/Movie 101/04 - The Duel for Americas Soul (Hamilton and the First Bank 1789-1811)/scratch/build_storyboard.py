"""Build the Ep 04 storyboard from storyboard_spec.txt and the voice timings in final_voiceover/lines.csv.

Writes storyboard.csv and storyboard.md (episode folder), and plan.md, scenes.json (skeleton animatic)
and assets/requests.json in the Noesis Studio project. Re-run after editing the spec; scene ids follow
spec order, so add new scenes as sNNNb rather than renumbering once the owner has commented.

    python scratch/build_storyboard.py <noesis project dir>
"""
import csv, json, re, sys
from pathlib import Path

EP = Path(__file__).resolve().parent.parent
PROJ = Path(sys.argv[1])
FPS = 24
REAL_BG = True  # see the note by last_bg
DOC_ZOOM = False
END = 2519.9  # length of voice.tight.wav (align report)

CODES = {
    'K': ('kinetic', 'kinetic-hook'), 'HT': ('host', 'host-close-talk'), 'HC': ('host', 'host-chart'),
    'HD': ('host', 'host-document'), 'HM': ('host', 'host-map-highlight'), 'HR': ('host', 'host-map-route'),
    'HP': ('host', 'host-painting'), 'FB': ('full', 'full-broll-image'), 'FD': ('full', 'full-document'),
    'FM': ('full', 'full-map-move'), 'S2': ('stage', 'stage-two-characters'), 'ST': ('stage', 'stage-talking-closeup'),
}

# asset key -> (what it must show, where it probably is)
ASSETS = {
    'weehawken_print': ('Weehawken shore / duelling ledge under the Palisades, period print', 'LOC prints; NYPL Digital Collections (PD); Wikimedia'),
    'map_hudson_1800s': ('Map of lower Manhattan, the Hudson and the Weehawken shore, about 1800', 'LOC maps; David Rumsey (check licence)'),
    'burr_portrait': ('Aaron Burr portrait (Vanderlyn, 1802)', 'Wikimedia Commons (NYHS painting, PD)'),
    'hamilton_trumbull': ('Alexander Hamilton portrait, John Trumbull 1806', 'Wikimedia Commons / National Gallery of Art (PD)'),
    'hamilton_statement_1804': ("Hamilton's statement on the impending duel, manuscript, 1804", 'LOC Hamilton Papers'),
    'duel_mund': ('Hamilton-Burr duel illustration after J. Mund (Beacon Lights of History, 1902)', 'Wikimedia File:Hamilton-burr-duel.jpg (PD)'),
    'nyc_view_1800': ('Lower Manhattan / waterfront view about 1800', 'LOC prints; NYPL (PD)'),
    'continental_notes': ('Continental currency notes 1775-1779, several denominations', 'Wikimedia Commons; Smithsonian NNC (CC0)'),
    'continental_note_1779': ('A Continental note of the 14 Jan 1779 issue', 'Wikimedia Commons; Smithsonian NNC'),
    'loan_office_certificate': ('Continental loan office certificate', 'Wikimedia Commons; Smithsonian NNC'),
    'funding_bond_1790': ('A US funded debt certificate under the 1790 Funding Act', 'Wikimedia Commons; Smithsonian NNC'),
    'first_bank_birch': ('Bank of the United States, Third Street, Philadelphia (William Birch, 1799)', 'Wikimedia Commons; LOC (PD)'),
    'first_bank_habs': ('First Bank of the United States building, HABS photograph', 'LOC HABS (PD)'),
    'flowing_hair_dollar': ('1794 Flowing Hair silver dollar', 'Smithsonian NNC (CC0); Wikimedia'),
    'tontine_coffee_house': ('Tontine Coffee House, Wall and Water Streets (Francis Guy, about 1797)', 'Wikimedia Commons (NYHS, PD)'),
    'congress_voting_independence': ('Congress Voting Independence (Pine and Savage)', 'Wikimedia Commons (PD)'),
    'jefferson_depreciation_table': ("Jefferson's table of the depreciation of Continental paper", 'LOC Jefferson Papers; Founders Online images'),
    'jcc_1780': ('Journals of the Continental Congress, 18 March 1780 page', 'LOC American Memory (JCC v.16); archive.org scans'),
    'spanish_milled_dollar': ('Spanish milled dollar (8 reales), 1770s-80s', 'Smithsonian NNC (CC0); Wikimedia'),
    'map_us_1790s': ('Map of the United States about 1790 with state boundaries', 'LOC maps (e.g. Abraham Bradley 1796, Morse 1790s) PD'),
    'continental_soldiers_1781': ('Continental soldiers at Yorktown, 1781 (Verger sketch)', 'Wikimedia Commons (Brown Univ., PD)'),
    'treaty_of_paris_west': ('Benjamin West, American Commissioners of the Preliminary Peace Negotiations (1783)', 'Wikimedia Commons (Winterthur, PD)'),
    'shays_rebellion_engraving': ("Shays' Rebellion engraving, crowd at a courthouse", 'Wikimedia Commons; LOC'),
    'shays_shattuck_1787': ('Daniel Shays and Job Shattuck woodcut, 1787', 'Wikimedia Commons (NYPL, PD)'),
    'springfield_arsenal_engraving': ("Springfield arsenal, Shays' Rebellion, 19th c. engraving", 'Wikimedia Commons; LOC'),
    'hancock_copley': ('John Hancock portrait, John Singleton Copley', 'Wikimedia Commons (MFA Boston, PD)'),
    'constitution_stearns': ('Washington as Statesman at the Constitutional Convention (Stearns, 1856)', 'Wikimedia Commons (VMFA, PD)'),
    'constitution_page1': ('The Constitution, engrossed copy, Article I page', 'NARA / Wikimedia (US government, PD)'),
    'federal_hall_inauguration': ("Washington's inauguration at Federal Hall (Amos Doolittle, 1790)", 'LOC; Wikimedia (PD)'),
    'treasury_act_1789': ('Act to establish the Treasury Department, 2 Sept 1789', 'LOC Statutes at Large v.1; NARA'),
    'federal_hall_print': ('Federal Hall, Wall Street, New York, about 1790', 'LOC; NYPL; Wikimedia (PD)'),
    'hamilton_trumbull_1792': ('Hamilton portrait by John Trumbull, 1792', 'Wikimedia Commons (PD)'),
    'house_journal_1789': ('House Journal, 21 Sept 1789 order for a report on public credit', 'LOC A Century of Lawmaking (PD)'),
    'report_public_credit': ('Report on Public Credit, 1790 printing, title page and accounts', 'LOC; archive.org (PD)'),
    'madison_portrait': ('James Madison portrait (Gilbert Stuart)', 'Wikimedia Commons (NGA, PD)'),
    'jefferson_peale': ('Thomas Jefferson portrait, Rembrandt Peale 1800', 'Wikimedia Commons (White House, PD)'),
    'jefferson_bargain_memo': ("Jefferson's account of the bargain on assumption and residence", 'LOC Jefferson Papers'),
    'presidents_house_nyc': ("The President's House (Macomb House), Broadway, New York", 'NYPL; LOC; Wikimedia (PD)'),
    'nyc_plan_1789': ('Plan of the City of New York, 1789', 'LOC maps; Wikimedia (PD)'),
    'maiden_lane_plaque': ('The plaque at 57 Maiden Lane today', 'Wikimedia Commons (CC BY-SA, needs credit) or owner photo'),
    'map_east_coast_1790s': ('East coast map about 1790: New York, Philadelphia, the Potomac', 'LOC maps (PD)'),
    'mount_vernon_print': ('Mount Vernon, period print', 'LOC; Wikimedia (PD)'),
    'robert_morris_portrait': ('Robert Morris portrait (Gilbert Stuart or C. W. Peale)', 'Wikimedia Commons (PD)'),
    'funding_act_1790': ('Act making provision for the debt of the United States, 4 Aug 1790', 'LOC Statutes at Large v.1'),
    'washington_plan_1803': ('Plan of the City of Washington, 1803', 'NARA via Wikimedia (PD)'),
    'bank_of_england_print': ('Bank of England, Threadneedle Street, period print', 'Ep 01 assets or Wikimedia (PD)'),
    'report_national_bank': ("Hamilton's Report on a National Bank, 1790, title page", 'LOC; archive.org (PD)'),
    'congress_hall_birch': ('Congress Hall / State House, Philadelphia (Birch engraving)', 'Wikimedia; LOC (PD)'),
    'jefferson_bank_opinion': ("Jefferson's opinion on the constitutionality of a national bank, 15 Feb 1791", 'LOC Jefferson Papers; Founders Online'),
    'bill_of_rights': ('The Bill of Rights, engrossed copy, 1789', 'NARA / Wikimedia (PD)'),
    'hamilton_bank_opinion': ("Hamilton's opinion on the constitutionality of the bank, 23 Feb 1791", 'LOC Hamilton Papers'),
    'bank_act_1791': ('Act to incorporate the Bank of the United States, 25 Feb 1791', 'LOC Statutes at Large v.1'),
    'philadelphia_birch_street': ('Philadelphia street view, Birch engravings 1798-1800', 'Wikimedia; LOC; Free Library (PD)'),
    'willing_portrait': ('Thomas Willing portrait', 'Wikimedia Commons (PD)'),
    'jefferson_madison_1791': ('Jefferson to Madison, 6 July 1791', 'LOC Jefferson Papers'),
    'washington_humphreys_1791': ('Washington to David Humphreys, 20 July 1791', 'LOC Washington Papers'),
    'washington_morris_1791': ('Washington to Gouverneur Morris, 28 July 1791', 'LOC Washington Papers'),
    'duer_portrait': ('William Duer portrait', 'Wikimedia Commons (check PD)'),
    'new_gaol_nyc': ('The New Gaol, City Hall Park, New York, period print', 'NYPL; LOC; Wikimedia (PD)'),
    'bagehot_portrait': ('Walter Bagehot photograph or engraving', 'Wikimedia Commons (PD)'),
    'coinage_act_1792': ('Coinage Act, 2 April 1792', 'LOC Statutes at Large v.1'),
    'washington_cabinet_currier': ('Washington and his Cabinet (Currier & Ives lithograph)', 'LOC (PD)'),
    'gazette_of_the_us': ('Gazette of the United States front page, 1791-92', 'LOC; archive.org (PD)'),
    'national_gazette': ('National Gazette front page, 1791-92', 'LOC; archive.org (PD)'),
    'whiskey_act_1791': ('Act of 3 March 1791 on distilled spirits', 'LOC Statutes at Large v.1'),
    'map_western_pa': ('Map of western Pennsylvania in the 1790s', 'LOC maps (Howell 1792 map of Pennsylvania) PD'),
    'whiskey_still_print': ('Period illustration of a whiskey still', 'LOC; Wikimedia (PD)'),
    'whiskey_rebellion_print': ('Whiskey Rebellion illustration (19th c.)', 'Wikimedia Commons; LOC (PD)'),
    'washington_proclamation_1794': ("Washington's proclamation of 7 Aug 1794", 'LOC broadsides (PD)'),
    'kemmelmeyer_review': ('Kemmelmeyer, Washington Reviewing the Western Army at Fort Cumberland', 'Met Museum 11302 (PD, Open Access)'),
    'washington_stuart': ('George Washington portrait (Gilbert Stuart)', 'Wikimedia Commons (PD)'),
    'gallatin_portrait': ('Albert Gallatin portrait (Gilbert Stuart)', 'Wikimedia Commons (Met, PD)'),
    'jefferson_gallatin_1802': ('Jefferson to Gallatin, October 1802', 'LOC Jefferson Papers'),
    'albany_print': ('Albany about 1800, period print', 'LOC; NYPL (PD)'),
    'albany_register_1804': ('Albany Register, 24 April 1804, with Cooper\'s letter', 'LOC Chronicling America (pre-1830 may be missing); NYS Library'),
    'hosack_portrait': ('David Hosack portrait (Rembrandt Peale or Sully)', 'Wikimedia Commons (PD)'),
    'hudson_palisades_print': ('The Hudson and the Palisades, period print', 'LOC; NYPL (PD)'),
    'hosack_letter_1804': ("Hosack's 17 Aug 1804 letter as printed (Coleman, Collection of the Facts, 1804)", 'archive.org; LOC (PD)'),
    'gallatin_report_1811': ("Gallatin's report on the Bank, 23 Jan 1811", 'FRASER asp_v2_338 (PD)'),
    'house_chamber_print': ('House of Representatives chamber, early 1800s drawing', 'LOC (Latrobe drawings, PD)'),
    'clinton_portrait': ('George Clinton portrait (Ezra Ames)', 'Wikimedia Commons (PD)'),
    'war_of_1812_painting': ('War of 1812 naval battle painting (e.g. Constitution vs Guerriere)', 'Wikimedia Commons (PD)'),
    'second_bank_print': ('Second Bank of the United States, Philadelphia, period print', 'LOC; Wikimedia (PD)'),
    'jackson_portrait': ('Andrew Jackson portrait (Earl or Sully)', 'Wikimedia Commons (PD)'),
}

# cast: who appears in stage scenes, and the stickman look used for them
CAST = [
    ('mascot', 'the host', 'throughout'),
    ('noble', 'Alexander Hamilton (green coat in the series cast file, once looks take colours)', 'ch 2 to 7'),
    ('noble', 'Thomas Jefferson', 'ch 2 to 6'),
    ('plain', 'James Madison (smallest figure)', 'ch 2 to 4'),
    ('soldier', 'George Washington (the general, tricorn)', 'ch 4 and 6'),
    ('banker', 'William Duer, dealers and speculators', 'ch 2 and 5'),
    ('noble', 'Alexander Macomb, Edmund Randolph, congressmen, Aaron Burr', 'ch 3 to 7'),
    ('soldier', 'Continental soldiers', 'ch 1 and 2'),
    ('farmer', 'farmers (Shays, the whiskey country)', 'ch 1 and 6'),
    ('plain / woman', 'citizens, lenders, crowds', 'throughout'),
]


def tc(t):
    m, s = divmod(t, 60)
    return f'{int(m):02d}:{s:05.2f}'


def snap(t):
    return round(round(t * FPS) / FPS, 4)


lines = list(csv.DictReader(open(EP / 'final_voiceover' / 'lines.csv', encoding='utf-8')))
byid = {int(r['line_id'][1:]): r for r in lines}

scenes, chapter = [], None
for raw in (EP / 'scratch' / 'storyboard_spec.txt').read_text(encoding='utf-8').splitlines():
    if raw.startswith('## '):
        chapter = raw[3:].strip()
        continue
    if not raw.strip() or raw.startswith('#'):
        continue
    parts = [p.strip() for p in raw.split('|')]
    first, code, visual, opts = parts[0], parts[1], parts[2], {}
    for p in parts[3:]:
        if '=' in p:
            k, v = p.split('=', 1)
            opts[k.strip()] = v.strip()
    if '@' in first:
        n, at = first.split('@')
        line, start = int(n), float(at)
    else:
        line = int(first)
        r = byid[line]
        prev_end = float(byid[line - 1]['end_s']) if line > 1 else 0.0
        start = 0.0 if line == 1 else float(r['start_s']) - min(0.1, float(r['start_s']) - prev_end)
    assert code in CODES, raw
    scenes.append(dict(line=line, key=first, start=snap(start), code=code, visual=visual, chapter=chapter, opts=opts))

for i, s in enumerate(scenes):
    s['id'] = f's{i + 1:03d}'
    s['end'] = scenes[i + 1]['start'] if i + 1 < len(scenes) else snap(END)
    assert s['end'] > s['start'], s
# narration: each line goes to the scene its start falls in; a line split with @ is cut at that word
for s in scenes:
    s['text'] = []
for r in lines:
    t = float(r['start_s'])
    owner = [s for s in scenes if s['start'] <= t + 0.1][-1]
    owner['text'].append(r['text'])
for i, s in enumerate(scenes):
    if i + 1 < len(scenes) and scenes[i + 1]['line'] == s['line'] and scenes[i + 1]['text'] == []:
        txt = s['text'][-1]
        cut = txt.index(' And the bank') if ' And the bank' in txt else None
        assert cut, 'only L548 is split mid-line'
        s['text'][-1], scenes[i + 1]['text'] = txt[:cut], [txt[cut + 1:]]
for s in scenes:
    s['narration'] = ' '.join(s['text'])

# transition into the next scene
for i, s in enumerate(scenes):
    nxt = scenes[i + 1] if i + 1 < len(scenes) else None
    if 't' in s['opts']:
        s['into'] = s['opts']['t']
    elif nxt is None:
        s['into'] = 'end'
    elif nxt['chapter'] != s['chapter']:
        s['into'] = 'fade'
    elif CODES[s['code']][0] == 'host' and CODES[nxt['code']][0] == 'host':
        s['into'] = 'push'
    else:
        s['into'] = 'cut'

# ---- storyboard.csv / storyboard.md (episode folder) ----
cols = ['shot_id', 'chapter', 'start_tc', 'end_tc', 'start_s', 'end_s', 'duration_s', 'start_frame', 'end_frame', 'frames',
        'layout', 'template', 'transition_into_next', 'year', 'caption', 'narration', 'visual_and_motion', 'assets']
with open(EP / 'storyboard.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f)
    w.writerow(cols)
    for s in scenes:
        lay, tpl = CODES[s['code']]
        sf, ef = round(s['start'] * FPS), round(s['end'] * FPS)
        w.writerow([s['id'], s['chapter'], tc(s['start']), tc(s['end']), f"{s['start']:.3f}", f"{s['end']:.3f}",
                    f"{s['end'] - s['start']:.2f}", sf, ef, ef - sf, lay, tpl, s['into'], s['opts'].get('y', ''),
                    s['opts'].get('c', ''), s['narration'], s['visual'], s['opts'].get('a', '')])

durs = sorted(s['end'] - s['start'] for s in scenes)
share = {}
for s in scenes:
    share[CODES[s['code']][0]] = share.get(CODES[s['code']][0], 0) + s['end'] - s['start']
used = {}
for s in scenes:
    for a in filter(None, s['opts'].get('a', '').split(',')):
        used.setdefault(a, []).append(s['id'])
missing = sorted(set(used) - set(ASSETS))
assert not missing, missing

esc = lambda x: x.replace('|', '/')
md = [f"# Ep 04 storyboard: The Duel for America's Soul",
      '',
      'Built from the finished voice-over (`final_voiceover/voice.tight.wav`, 41:59.9) and its line timings (`final_voiceover/lines.csv`), '
      'at 24 fps. Every scene starts on the first word of its idea (0.1 s early, inside the pause) and ends on the frame where the next one starts, '
      'so the scenes cover every frame with no gap. Generated by `scratch/build_storyboard.py` from `scratch/storyboard_spec.txt`; '
      'edit the spec and re-run rather than editing this file. The same table, with frames and assets, is in `storyboard.csv`, '
      'and in Noesis Studio as `noesis_studio/projects/ep04_duel/scenes.json` (plan stage).',
      '',
      f"**{len(scenes)} scenes.** Median length {durs[len(durs) // 2]:.1f} s, shortest {durs[0]:.1f} s, longest {durs[-1]:.1f} s.",
      'Share of runtime: ' + ', '.join(f"{k} {v / END * 100:.0f}%" for k, v in sorted(share.items(), key=lambda x: -x[1])) + '.',
      '',
      '**Transitions** (`into next`): `cut` hard cut on the frame; `push` the host stays and the screen box slides the new content in from the right; '
      '`fade` a short dip between chapters; `hard cut` a deliberate jolt (a gunshot, a default). Today the engine cuts between scenes; '
      'push and fade between two scenes need a small engine addition (question 1 in `plan.md`).',
      '']
for ch in dict.fromkeys(s['chapter'] for s in scenes):
    md += [f'## {ch}', '', '| Id | Start | Length | Layout / template | Narration | What we see | Into next |', '|---|---|---|---|---|---|---|']
    for s in scenes:
        if s['chapter'] != ch:
            continue
        lay, tpl = CODES[s['code']]
        extra = ''.join(f' *{k}: {s["opts"][x]}*' for k, x in (('year', 'y'), ('caption', 'c')) if x in s['opts'])
        md.append(f"| {s['id']} | {tc(s['start'])} | {s['end'] - s['start']:.1f} s | {lay} / {tpl} | {esc(s['narration'])} | {esc(s['visual'])}{extra} | {s['into']} |")
    md.append('')
(EP / 'storyboard.md').write_text('\n'.join(md), encoding='utf-8')

# ---- plan.md (Noesis Studio, sign-off 1) ----
plan = ["# Plan: The Duel for America's Soul (Movie 101, Ep 04)", '',
        'Sign-off 1. Nothing is animated or rendered until you approve this. The full shot list with exact times, lengths and transitions is '
        "the episode's `storyboard.md` / `storyboard.csv`; this page is the summary for the review page.", '',
        '## Look', '',
        '- **Theme:** `parchment` for the whole episode (cream paper, brown ink).',
        "- **Why it fits:** 1775 to 1811 is an age of printed reports, letters and charters; most proof on screen is a document, and parchment makes the scans sit naturally in the frame.",
        '- **Explainer moments on white (`whiteboard`):** the money mechanics: how a certificate becomes a bond (s' + ', s'.join(s['id'][1:] for s in scenes if s['opts'].get('th') == 'whiteboard') + ').',
        '- **Serious stretches:** Shays (ch 1), the Whiskey Rebellion killings (ch 6) and the duel (cold open, ch 7) use documents, maps and paintings with the host serious; no MS Paint gags, no reconstruction of the wound.',
        '', '## Cast', '', '| Look | Who it is | Where |', '|---|---|---|']
plan += [f'| {a} | {b} | {c} |' for a, b, c in CAST]
plan += ['', 'Real people always appear in B-roll as public domain portraits; the stickman looks are for stage scenes only, and each is named with a caption the first time.',
         '', '## Numbers', '',
         f'- {len(scenes)} scenes over 41:59.9, median {durs[len(durs) // 2]:.1f} s. ' + ', '.join(f"{k} {v / END * 100:.0f}%" for k, v in sorted(share.items(), key=lambda x: -x[1])) + ' of the runtime (LONGFORM.md asks host 30-45%, full 35-45%, stage 10-20%, kinetic up to 5%).',
         '- Chapters start on the line timings in `chapters.csv`; each chapter\'s first scene carries its chapter title as the caption.',
         '', '## Scenes', '', '| Id | Time | Length | Narration (first words) | Layout / template | What we see | Assets | Into next |', '|---|---|---|---|---|---|---|---|']
for s in scenes:
    lay, tpl = CODES[s['code']]
    first = ' '.join(s['narration'].split()[:8])
    plan.append(f"| {s['id']} | {tc(s['start'])} | {s['end'] - s['start']:.1f} s | {esc(first)}... | {lay} / {tpl} | {esc(s['visual'])} | {s['opts'].get('a', '-')} | {s['into']} |")
plan += ['', '## Assets', '', '| Asset | What it must show | Scenes | Where to look |', '|---|---|---|---|']
plan += [f"| {k} | {ASSETS[k][0]} | {', '.join(v)} | {ASSETS[k][1]} |" for k, v in sorted(used.items())]
plan += ['', 'Status of each download is in `assets/requests.json` (open until downloaded) and `assets/index.json` (what is in the project).',
         '', '## Questions for the owner', '',
         '1. **Transitions between scenes.** The engine cuts between scenes. The storyboard plans a push where two host scenes follow each other and a short fade between chapters. That needs a small addition to the engine (a scene-level `enter`). Add it, or keep hard cuts everywhere?',
         '2. **Stickman looks for the founders.** The library has no per-person colours, so Hamilton, Jefferson and Burr would all be the `noble` look, told apart only by captions. Add a colour option to looks (green coat Hamilton, brown coat Jefferson, as in the research cast), or keep it as is?',
         '3. **Theme.** Parchment throughout, whiteboard for the mechanics. Or a darker `ledger-night` for the duel scenes?',
         '4. **The long-form templates** (`chapter-card`, `money-counter`, `price-compare`, `series-timeline` in LONGFORM.md) are not built yet. The plan uses captions for chapter titles and the chart/card layers for counters. Build them first, or go ahead with what exists?']
(PROJ / 'plan.md').write_text('\n'.join(plan) + '\n', encoding='utf-8')

# ---- scenes.json: an animatic skeleton on the real times ----
EAST = {'center': [-75.5, 40.0], 'width': 14}
VIEWS = {'091': {'center': [-62.6, 17.2], 'width': 4}, '092': {'center': [-64.7, 17.7], 'width': 3}, '574': {'center': [-40, 45], 'width': 90},
         '002': {'center': [-74.0, 40.75], 'width': 2}, '537': {'center': [-74.0, 40.75], 'width': 2},
         '438': {'center': [-79.9, 40.3], 'width': 5}, '445': {'center': [-79.9, 40.3], 'width': 5}, '450': {'center': [-79.9, 40.3], 'width': 5},
         '460': {'center': [-79.9, 40.3], 'width': 5}, '482': {'center': [-82, 35], 'width': 26}}


def short(v, n=6):
    w = v.replace('"', '').split()
    return ' '.join(w[:n])


# Owner, 23 Oct: host and stage scenes sit on a real picture, not the plain backdrop. Until a scene gets its own,
# it borrows the last B-roll picture shown before it (blurred behind the host, sharp with a slow zoom on stage).
index = {x['file']: x for x in json.loads((PROJ / 'assets' / 'index.json').read_text(encoding='utf-8'))['assets']}
files = {Path(f).stem: f for f in index if f.startswith('assets/images/') or f.startswith('assets/maps/')}


def size_of(f):
    from PIL import Image
    return list(Image.open(PROJ / f).size)


docs = {Path(f).stem: f for f in index if f.startswith('assets/documents/')}


def smooth_copy(f):
    """A 2560 px copy for anything that moves or zooms: the browser shimmers ("waves") when it scales a
    huge engraving down every frame, so it gets a clean, pre-shrunk version instead. Logged like the original."""
    from PIL import Image
    im = Image.open(PROJ / f)
    if im.width <= 2600:
        return f
    rel = f"assets/smooth/{Path(f).stem}.jpg"
    if not (PROJ / rel).exists():
        (PROJ / rel).parent.mkdir(exist_ok=True)
        im.convert('RGB').resize((2560, round(im.height * 2560 / im.width)), Image.LANCZOS).save(PROJ / rel, quality=92)
    if rel not in index:
        src = index[f]
        index[rel] = {**src, 'file': rel, 'title': src.get('title', '') + ' (2560 px copy for smooth motion)', 'shows': src.get('shows', ''), 'by': 'claude (ep04 storyboard thread)'}
    return rel



# ---- scene content: detail table, cast and poses read from the plan's words ----
sys.path.insert(0, str(Path(__file__).resolve().parent))
from scene_detail import D as DETAIL, EMPH, PLACES  # noqa: E402

WORDS = json.loads((PROJ / 'audio' / 'voice.tight.words.json').read_text(encoding='utf-8'))
CAST_LOOKS = [('Washington', 'washington', 1.75), ('Hamilton', 'hamilton', 1.5), ('Jefferson', 'jefferson', 1.65), ('Madison', 'madison', 1.3),
              ('Burr', 'burr', 1.5), ('Duer', 'duer', 1.5), ('Macomb', 'macomb', 1.5), ('Gallatin', 'gallatin', 1.5),
              ('Randolph', 'noble', 1.5), ('Lee and White', 'noble', 1.5), ('congressmen', 'noble', 1.5), ('delegates', 'noble', 1.5),
              ('Congress', 'noble', 1.5), ('soldier', 'soldier', 1.5), ('officer', 'soldier', 1.5), ('farmer', 'farmer', 1.5),
              ('woman', 'woman', 1.5), ('dealer', 'banker', 1.5), ('speculator', 'banker', 1.5), ('banker', 'banker', 1.5),
              ('merchant', 'banker', 1.5), ('broker', 'banker', 1.5), ('foreign owner', 'banker', 1.5), ('lenders', 'plain', 1.5),
              ('crowd', 'plain', 1.5), ('people', 'plain', 1.5), ('citizen', 'plain', 1.5), ('American', 'plain', 1.5),
              ('carpenter', 'peasant', 1.5), ('clerk', 'plain', 1.5), ('customs officer', 'noble', 1.5), ('collector', 'noble', 1.5),
              ('jailers', 'soldier', 1.5), ('seconds', 'noble', 1.5), ('surgeon', 'plain', 1.5), ('state', 'noble', 1.5), ('Treasury', 'hamilton', 1.5)]
POSES = [('shakes', 'stand', 'shake'), ('arms crossed', 'armsCrossed', None), ('folds his arms', 'armsCrossed', None), ('unimpressed', 'armsCrossed', None),
         ('pleased', 'happy', None), ('hands on hips', 'hipsHands', None), ('defiant', 'hipsHands', None), ('nervous', 'nervous', None),
         ('sad', 'sad', None), ('quiet', 'sad', None), ('thinking', 'think', None), ('plotting', 'sneaky', None), ('offers', 'offer', None),
         ('hands', 'offer', None), ('points', 'point', None), ('fists', 'fist', None), ('waving', 'cheer', None), ('reads', 'think', None),
         ('writes', 'explain', None), ('refuses', 'armsCrossed', None), ('crowd', 'angry', None), ('line up', 'stand', None)]
PROPS = [('note', 'banknote'), ('bills', 'banknote'), ('bond', 'bond'), ('moneybag', 'moneybag'), ('ledger', 'ledger'), ('quill', 'quill'),
         ('burns', 'torch'), ('torch', 'torch'), ('coins', 'coin'), ('coin', 'coin'), ('musket', 'musket'), ('letters', 'scroll'),
         ('paper', 'scroll'), ('flag', 'flag'), ('scrip', 'bond'), ('certificate', 'bond'), ('IOU', 'scroll'), ('dividends', 'moneybag'), ('vote', 'scroll')]
OBJECTS = [('table', 'table'), ('chest', 'chest'), ('cannon', 'cannon'), ('tree', 'tree'), ('Bank of New York', 'bank'), ('counter', 'bank'),
           ('jail', 'house'), ('price board', 'coinStack'), ('stack', 'coinStack')]
HOST_POSES = [('shrug', 'shrug'), ('points up', 'pointUp'), ('think', 'think'), ('counts', 'count'), ('wide eyes', 'shocked'), ('serious', 'handsBehind'),
              ('gestures', 'gesture'), ('turns to the viewer', 'gesture'), ('subscribe', 'pointUp'), ('to camera', 'explain')]
GENERIC = ('noble', 'plain', 'banker', 'woman', 'peasant', 'soldier', 'farmer')
PUNCT = "'\".,;:!?"


def word_at(s, token):
    """Seconds into the scene where `token` is first spoken (0.15 s early), or None."""
    tok = token.lower().strip(PUNCT)
    for w in WORDS:
        if s['start'] - 0.05 <= w['start'] < s['end'] and w['word'].lower().strip(PUNCT).startswith(tok):
            return round(max(0, w['start'] - s['start'] - 0.15), 2)
    return None


def resolve_at(obj, s):
    if isinstance(obj, dict):
        for k, v in list(obj.items()):
            if k == 'at' and isinstance(v, str) and v.startswith('@'):
                t = word_at(s, v[1:])
                obj[k] = t if t is not None else 0.5
            else:
                resolve_at(v, s)
    elif isinstance(obj, list):
        for x in obj:
            resolve_at(x, s)


def cast_of(visual):
    found, low = [], visual.lower()
    for name, look, scale in CAST_LOOKS:
        i = low.find(name.lower())
        if i >= 0 and look not in [f[1] for f in found if f[1] not in GENERIC] and not any(f[2] <= i < f[3] for f in found):
            found.append((name, look, i, i + len(name), scale))
    found.sort(key=lambda f: f[2])
    return found[:3]


def stage_content(s, sc, dur):
    v = s['visual']
    low = v.lower()
    cast = cast_of(v) or [('someone', 'plain', 0, 0, 1.5)]
    if len(cast) == 1 and any(k in low for k in ('two', 'line', 'crowd', 'lenders', 'brokers', 'between')):
        cast = cast + [('', 'woman' if cast[0][1] == 'plain' else 'plain', 0, 0, 1.5)]
    if any(k in low for k in ('crowd', 'line up', 'brokers', 'lenders')) and len(cast) < 3:
        cast = cast + [('', 'peasant', 0, 0, 1.4)]
    n = min(len(cast), 3)
    xs = {1: [960], 2: [640, 1280], 3: [480, 960, 1440]}[n]
    pose, gesture = 'explain', None
    for key, p, g in POSES:
        if key in low:
            pose, gesture = p, g
            break
    prop = next((pr for key, pr in PROPS if key in low), None)
    chars = []
    for i, (name, look, _, _, scale) in enumerate(cast[:3]):
        c = {'look': look, 'x': xs[i], 'scale': scale, 'pose': 'stand', 'idle': False}
        if i == n - 1 and n > 1:
            c['facing'] = -1
        mine = pose if i == 0 else ('stand' if pose in ('explain', 'offer', 'point', 'writes') else pose)
        keys = [{'at': round(0.3 + 0.4 * i, 2), 'pose': mine}]
        if gesture and i == 0:
            keys.append({'at': 0.9, 'gesture': gesture, 'dur': 1.2})
        if dur > 5:
            keys.append({'at': round(dur * 0.6, 2), 'pose': 'explain' if i == 0 else 'stand'})
        c['keys'] = keys
        if prop and i == 0:
            c['hold'] = {'front': prop}
        chars.append(c)
    sc['characters'] = chars
    objs = []
    for key, o in OBJECTS:
        if key in low:
            ob = {'kind': o, 'x': 960}
            if o == 'chest':
                ob['open'] = False
            if o == 'coinStack':
                ob['count'] = 4
            objs.append(ob)
            break
    if objs:
        sc['objects'] = objs
    half = round(min(dur, 6) * 0.5, 2)
    # owner, 24 Oct: no camera push on stage scenes; on the half-resolution drawing it read as a shake
    names = [c[0] for c in cast[:3] if c[0][:1].isupper() and c[1] not in GENERIC]
    if names and 'caption' not in sc:
        sc['caption'] = {'text': ' and '.join(dict.fromkeys(names)), 'at': 0.3}
    sc.pop('texts', None)


def host_keys(visual, dur):
    low = visual.lower()
    pose = next((p for key, p in HOST_POSES if key in low), 'explain')
    keys = [{'at': 0.3, 'pose': 'gesture' if pose == 'explain' else pose}]
    if pose == 'shocked':
        keys.append({'at': 1.6, 'pose': 'explain'})
    elif dur > 4:
        keys.append({'at': round(dur * 0.55, 2), 'pose': 'count' if pose == 'explain' else 'explain'})
    return {'keys': keys, 'idle': False}  # owner, 24 Oct: no idle sway, it read as shaking



def doc_layer(d, s):
    """A document page; when the download logged where the quoted phrase sits, zoom to it and mark it."""
    l = {'layer': 'document', 'file': d}
    m = re.search(r'phrase box \[([0-9.]+), ([0-9.]+), ([0-9.]+), ([0-9.]+)\]', index.get(d, {}).get('shows', ''))
    if m:
        x, y, w, h = map(float, m.groups())
        pad_w, pad_h = 0.5, 0.18
        fx, fy = max(0, min(1 - pad_w, x + w / 2 - pad_w / 2)), max(0, min(1 - pad_h, y + h / 2 - pad_h / 2))
        if DOC_ZOOM:
            l['focus'] = {'at': 0.6, 'box': [round(fx, 3), round(fy, 3), pad_w, pad_h], 'dur': 1.2}
        if s['code'] in ('HD', 'FD') and s['opts'].get('mark', '1') != '0':
            l['marks'] = [{'type': 'highlight', 'box': [round(x - 0.01, 3), round(y - 0.004, 3), round(min(w * 2.2, 0.97 - x), 3), round(h * 2.4, 3)], 'at': 1.9}]
    return l



# Owner, 23 Oct: pictures are never cropped. Each is shown whole (fit: contain) with a gentle push that
# ends exactly at the full picture, over a heavily blurred copy of itself filling the rest of the frame.
# Owner, 23 Oct: a slow push from 96% to the whole picture, never past it, so nothing is cut off.
GENTLE = [{'from': [0.5, 0.5, 0.96], 'to': [0.5, 0.5, 1.0]}]
BOX = {'full': (1920, 1080), 'host': (1160, 652), 'close': (1080, 608)}


def fit_copy(f, box):
    """A copy the exact size the picture fills in its box at full zoom, shrunk once with Lanczos. The browser then
    scales it by at most 4% per frame instead of shrinking a huge scan, which is what made fine lines flicker."""
    from PIL import Image
    src = PROJ / f
    im = Image.open(src)
    bw, bh = box
    k = min(bw / im.width, bh / im.height)
    w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
    if w >= im.width:
        return f
    rel = f"assets/fit/{Path(f).stem}_{bw}.jpg"
    if not (PROJ / rel).exists():
        (PROJ / rel).parent.mkdir(exist_ok=True)
        im.convert('RGB').resize((w, h), Image.LANCZOS).save(PROJ / rel, quality=93)
    if rel not in index:
        orig = index.get(f) or next((a for a in index.values() if Path(a['file']).stem == Path(f).stem), {})
        index[rel] = {**orig, 'file': rel, 'title': orig.get('title', '') + f' ({w} px copy, sized for its place on screen)',
                      'by': 'claude (ep04 storyboard thread)'}
    return rel


def whole_image(f, n):
    return {'layer': 'image', 'file': f, 'fit': 'contain', 'move': GENTLE[n % len(GENTLE)]}


MOVES = ['in', 'right', 'out', 'left', 'up', 'in', 'down']
TRANS = {'push': 'push', 'fade': 'fade', 'cut': 'fade', 'hard cut': 'cut', 'end': 'fade'}
last_bg = cur_ch = None
# Owner, 23 Oct: documents stay whole on screen with no zoom. Plain white backgrounds were tried and dropped
# the same evening: the blurred picture backgrounds stay (REAL_BG).
REAL_BG = True
DOC_ZOOM = False
import globe_shots  # noqa: E402
SHOTS, globe_cam, globe_ch = {}, None, None
GLOBE_SKIP = {'002', '537'}  # the Hudson crossings stay on the 1812 Eddy map
# where each chapter's host and stage scenes start out, until a B-roll picture of the chapter takes over
CH_BG = {'01_cold_open': 'nyc_view_1800', '02_ch1': 'congress_voting_independence', '03_ch2': 'federal_hall_print',
         '04_ch3': 'presidents_house_nyc', '05_ch4': 'first_bank_winter_1811', '06_ch5': 'tontine_coffee_house',
         '07_ch6': 'washington_cabinet_currier', '08_ch7': 'albany_print'}
out = []
for n, s in enumerate(scenes):
    own = [files[a] for a in s['opts'].get('a', '').split(',') if a in files]
    own_docs = [docs[a] for a in s['opts'].get('a', '').split(',') if a in docs]
    if CODES[s['code']][0] == 'full' and own:
        # a face blurred behind the host looks odd: backgrounds are places, paintings of events, maps
        scenic = [f for f in own if not re.search(r'portrait|dollar|note|certificate|bond|coin', f) and 'portrait' not in index.get(f, {}).get('shows', '').lower()]
        if scenic:
            last_bg = scenic[0]
    if s['chapter'] != cur_ch:
        cur_ch = s['chapter']
        last_bg = files.get(CH_BG.get(cur_ch, ''), last_bg)
    bgf = s['opts'].get('bg') and files.get(s['opts']['bg']) or last_bg
    if s['code'] in ('HM', 'HR') and any('assets/maps/' in f for f in own):
        bgf = next(f for f in own if 'assets/maps/' in f)  # the period map behind the drawn map
    bgf = smooth_copy(bgf) if bgf else None
    lay, tpl = CODES[s['code']]
    sc = {'id': s['id'], 'layout': lay, 'start': s['start'], 'end': s['end'], 'template': tpl,
          'note': f"{s['visual']} [into next: {s['into']}]" + (f" [assets: {s['opts']['a']}]" if 'a' in s['opts'] else '')}
    if n:
        sc['transition'] = TRANS[scenes[n - 1]['into']]
    if 'y' in s['opts']:
        sc['year'] = s['opts']['y']
    if 'c' in s['opts']:
        sc['caption'] = {'text': s['opts']['c'], 'at': 0.3}
    if 'th' in s['opts']:
        sc['theme'] = s['opts']['th']
    dur = s['end'] - s['start']
    # what the box or frame shows: the real picture or page when it is downloaded, otherwise a storyboard card
    media = [doc_layer(d, s) for d in own_docs] +             [whole_image(fit_copy(f, BOX['close' if s['code'] == 'HT' else ('host' if CODES[s['code']][0] == 'host' else 'full')]), n + i) for i, f in enumerate(own)]
    for i, m in enumerate(media):
        if i:
            m['at'] = round(dur * i / len(media), 2)
    card = {'layer': 'card', 'text': short(s['visual']), 'sub': 'storyboard'}
    if s['code'] in ('HM', 'HR', 'FM'):
        card = {'layer': 'map', 'view': {'from': VIEWS.get(f"{s['line']:03d}", EAST)}}
        media = []
    if lay == 'kinetic':
        sc['text'] = s['narration']
    elif lay == 'host':
        sc['side'] = 'left'
        if bgf and REAL_BG:
            sc['background'] = {'image': bgf, 'size': size_of(bgf), }
        # a talking close-up shows the picture the story is on, not a storyboard card
        if not media and tpl == 'host-close-talk' and bgf:
            media = [{'layer': 'image', 'file': bgf, 'move': 'in'}]
        sc['screen'] = media or [card]
        if tpl == 'host-close-talk':
            sc['close'] = True
    elif lay == 'full':
        sc['layers'] = media or [card]
    else:
        sc['ground'] = 1072  # owner, 24 Oct: feet on the bottom edge of the frame, not floating mid-air
        if bgf and REAL_BG:
            sc['background'] = {'image': bgf, 'size': size_of(bgf), 'blur': 6, 'dim': 0.2}
        sc['characters'] = [{'look': 'noble', 'x': 640, 'pose': 'explain'}] + ([{'look': 'plain', 'x': 1280, 'facing': -1, 'pose': 'stand'}] if tpl == 'stage-two-characters' else [])
        sc['texts'] = [{'text': short(s['visual']), 'x': 960, 'y': 160, 'size': 48}]
        stage_content(s, sc, dur)
    key = s['key']
    det = DETAIL.get(key, {})
    if lay == 'host':
        sc['host'] = host_keys(s['visual'], dur)
        if 'screen' in det:
            sc['screen'] = [dict(l) for l in det['screen']]
        if 'screen_extra' in det:
            sc['screen'] = (media or [card]) + [dict(l) for l in det['screen_extra']]
    if lay == 'full':
        first_img = next((l for l in sc.get('layers', []) if l['layer'] == 'image'), None)
        if first_img and 'background' not in sc and REAL_BG:
            sc['background'] = {'image': first_img['file'], 'size': size_of(first_img['file']), 'blur': 28, 'dim': 0.35}
    gl = [l for l in (det.get('screen') or det.get('layers') or []) if l.get('layer') == 'map']
    if gl and key not in GLOBE_SKIP:
        if s['chapter'] != globe_ch:
            globe_ch, globe_cam = s['chapter'], None
        sf, ef = round(s['start'] * FPS), round(s['end'] * FPS)
        spec, globe_cam = globe_shots.shot_for(key, gl[0], dur, ef - sf, PLACES, lambda w: word_at(s, w), globe_cam)
        SHOTS[s['id']] = spec
        clip = f"assets/clips/globe_{s['id']}.mp4"
        if (PROJ / clip).exists():
            if clip not in index:
                index[clip] = {'file': clip, 'kind': 'video', 'title': f"Globe map shot {s['id']} (rendered for Ep 04)",
                               'shows': f"Globe fly-through for {s['id']}: {s['visual']}",
                               'source': 'motion_graphics/globe/globe.html (this repo); imagery NASA GIBS Blue Marble (public domain), terrain Mapzen Terrarium on AWS Open Data, 1790 borders Newberry Library AHCB',
                               'url': '', 'license': 'own-work', 'credit': 'NASA Blue Marble; Mapzen terrain; Newberry Library', 'by': 'claude (ep04 storyboard thread)'}
            video = {'layer': 'video', 'file': clip, 'fit': 'cover', 'credit': False}  # the clip carries its own credit line
            extras = [dict(l) for l in (det.get('screen') or []) if l.get('layer') != 'map']
            keep = {k: sc[k] for k in ('id', 'start', 'end', 'note', 'year', 'caption', 'transition', 'theme') if k in sc}
            if extras:
                resolve_at(extras, s)
                sc = {**keep, 'layout': 'host', 'template': 'host-globe-map', 'side': 'left', 'host': host_keys(s['visual'], dur), 'screen': [video] + extras}
            else:
                sc = {**keep, 'layout': 'full', 'template': 'full-globe-map', 'layers': [video]}
                if lay == 'host':
                    sc['host'] = {'side': 'left', 'at': 0.4, 'idle': False, 'keys': [{'at': 0.6, 'pose': 'point'}, {'at': round(min(2.4, dur * 0.6), 2), 'pose': 'explain'}]}
            sc.pop('theme', None)
            out.append(sc)
            continue
    if 'replace' in det:  # a scene rebuilt by hand, e.g. a real period map with pins and arrows
        keep = {k: sc[k] for k in ('id', 'start', 'end', 'note', 'year', 'caption', 'transition', 'theme') if k in sc}
        sc = {**keep, **json.loads(json.dumps(det['replace']))}
        if sc.pop('use_bg', False) and bgf and REAL_BG:
            sc['background'] = {'image': bgf, 'size': size_of(bgf), 'blur': 10, 'dim': 0.2}
        for k in ('background',):
            if k in sc and 'image' in sc[k] and 'size' not in sc[k]:
                sc[k]['size'] = size_of(sc[k]['image'])
        resolve_at(sc, s)
    if lay == 'full' and 'layers' in det and 'replace' not in det:
        sc['layers'] = [dict(l) for l in det['layers']]
    if lay == 'kinetic' and EMPH.get(key):
        sc['emphasis'] = EMPH[key]
    # later screen layers must start after earlier ones, and inside the scene
    for group in ('screen', 'layers'):
        ls = sc.get(group, [])
        resolve_at(ls, s)
        last = -1
        for l in ls:
            if l.get('at', 0) <= last:
                l['at'] = round(last + 0.8, 2)
            last = l.get('at', 0)
        if ls and ls[-1].get('at', 0) >= dur - 0.3:
            for i, l in enumerate(ls):
                if i:
                    l['at'] = round(dur * i / len(ls), 2)
    out.append(sc)
globe_shots.write_shots(SHOTS, EP / 'motion_graphics' / 'globe' / 'shots.js')
idx_file = PROJ / 'assets' / 'index.json'
idx = json.loads(idx_file.read_text(encoding='utf-8'))
idx['assets'] = sorted(index.values(), key=lambda a: a['file'])
idx_file.write_text(json.dumps(idx, indent=2, ensure_ascii=False) + chr(10), encoding='utf-8')
ep = json.loads((PROJ / 'scenes.json').read_text(encoding='utf-8'))
# owner, 23 Oct: no sepia tint on pictures, clips and globe maps; they keep their own colours
# owner, 24 Oct: a real paper texture (ambientCG Paper002, CC0) at 5% over every background, on a neutral light backdrop
PAPER_TEX = 'assets/textures/paper.jpg'
# owner, 24 Oct: when a shot continues the same set-up (host to host, or the same background or picture), it
# simply cuts, so the host and the backdrop stay put; only a real change of shot gets the soft fade.
def setup(sc):
    bgi = (sc.get('background') or {}).get('image')
    media = [l.get('file') for l in sc.get('layers', []) if l.get('file')]
    return sc['layout'], bgi, tuple(media) if sc['layout'] == 'full' else None
for prev, sc in zip(out, out[1:]):
    if sc.get('transition') == 'cut':
        continue
    a_, b_ = setup(prev), setup(sc)
    same = a_[0] == b_[0] and (a_[0] == 'host' or (a_[1] and a_[1] == b_[1]) or (a_[2] and a_[2] == b_[2]))
    sc['transition'] = 'cut' if same else 'fade'
# owner, 24 Oct: transitions are decided in Resolve; the shots are rendered with plain cuts between them
for sc in out[1:]:
    sc['transition'] = 'cut'
for sc in out:
    bgd = sc.get('background')
    if bgd and bgd.get('image') and bgd.get('paper') is not False:
        bgd['paper'], bgd['paperOpacity'] = PAPER_TEX, 0.05
THEME = {'base': 'parchment', 'media': {'grade': 'none'},
         'backdrop': {'color': '#eeece7', 'texture': 'none', 'grain': 0, 'vignette': 0.1, 'image': PAPER_TEX, 'imageOpacity': 0.05}}
ep.update({'audio': 'audio/voice.tight.wav', 'words': 'audio/voice.tight.words.json', 'places': PLACES, 'theme': THEME, 'scenes': out})
(PROJ / 'scenes.json').write_text(json.dumps(ep, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')

# ---- asset requests ----
req_file = PROJ / 'assets' / 'requests.json'
old = {r['name']: r for r in json.loads(req_file.read_text(encoding='utf-8')).get('requests', [])} if req_file.exists() else {}
ids = [int(r['id'][1:]) for r in old.values()]
reqs = []
for k, v in sorted(used.items()):
    if k in old:
        r = old[k]
        r['scene'], r['scenes'] = v[0], v
    else:
        ids.append(max(ids, default=0) + 1)
        r = {'id': f'r{ids[-1]}', 'name': k, 'need': ASSETS[k][0], 'scene': v[0], 'scenes': v,
             'use': 'document' if any(x in k for x in ('act_', 'report', 'memo', 'opinion', 'letter', 'statement', 'journal', 'jcc', 'register', 'constitution', 'bill_of', 'proclamation', 'gazette', '_1791', '_1802', 'table')) else 'image',
             'why': 'Ep 04 storyboard', 'search': [ASSETS[k][0]], 'sources': [ASSETS[k][1]], 'status': 'open'}
    reqs.append(r)
# requests whose asset the storyboard no longer uses are kept, so a finished download is never lost
reqs += [r for k, r in old.items() if k not in used]
req_file.write_text(json.dumps({'requests': reqs}, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print(len(scenes), 'scenes;', len(used), 'assets;', {k: f'{v / END * 100:.0f}%' for k, v in share.items()}, 'median', round(durs[len(durs) // 2], 2), 'min', round(durs[0], 2), 'max', round(durs[-1], 2))
