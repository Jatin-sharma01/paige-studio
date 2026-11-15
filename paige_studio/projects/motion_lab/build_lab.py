"""The motion lab: a reel of the panels, kinetic styles, transitions and skits, each on the sentence it illustrates, with the
real Video 06 narration (cut from its voice track), effects and music. Not a video for upload: it is the place to see what
each template does. Every figure on screen is Video 06's own.

    python projects/motion_lab/build_lab.py

Cuts the narration into audio/voice.tight.wav (with its words and mouth levels), copies the pictures it needs from
china_ai_bubble, then builds scenes.json with the scene kit, the director, the effects and the music.
"""
import json
import shutil
import sys
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
for sub in ('builder', 'shared', 'sound'):
    sys.path.insert(0, str(ROOT / 'agents' / sub))
import assets_index  # noqa: E402
import sound  # noqa: E402
from scenekit import Video  # noqa: E402
from sentences import sentences  # noqa: E402

SRC = ROOT / 'projects' / 'china_ai_bubble'
GAP = 0.35  # seconds of quiet between two pieces of narration

# The narration, in reel order: Video 06 sentence numbers, first to last (scratch/sentences.txt there).
PIECES = [(0, 0), (2, 2), (3, 3), (5, 5), (9, 9), (27, 27), (39, 39), (67, 68), (81, 81), (95, 95), (101, 101), (107, 109), (113, 115), (128, 130),
          (132, 132), (138, 139), (151, 152), (168, 170), (171, 171), (218, 218), (226, 226), (255, 255), (258, 260), (263, 263), (274, 274), (275, 275),
          (285, 285), (295, 297), (309, 309), (327, 327), (329, 329), (331, 331), (350, 350), (351, 352), (358, 359), (410, 410), (422, 423), (446, 447),
          (456, 456), (473, 473)]

LUJ, BOARD, FIN, HALL = 'shanghai_lujiazui_skyline', 'china_stock_board_red_green', 'beijing_financial_street', 'china_brokerage_hall_investors'
HOOVER, NVHQ, WAFER, DCA, DCX, NIGHT = 'commerce_department_hoover_building', 'nvidia_headquarters_santa_clara', 'semiconductor_wafer_closeup', 'data_center_server_aisle', 'data_center_exterior_aerial', 'shanghai_pudong_night'
BGS = ['bg_laptop_charts', 'bg_server_rack_closeup', 'bg_boardroom_table', 'bg_fog_skyline', 'bg_chip_packaging_lab', 'bg_hong_kong_exchange_square', 'bg_trading_floor_screens', 'bg_storm_clouds_city', 'bg_beijing_cbd_night',
       'pboc_headquarters_beijing', 'csrc_headquarters_beijing', 'shanghai_stock_exchange_building', 'tencent_headquarters_shenzhen', 'gpu_graphics_card_closeup']


def read_wav(path):
    with wave.open(str(path), 'rb') as w:
        return w.getframerate(), np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)


def cut_narration():
    """Writes the lab's voice, words and levels from the pieces. Returns a map: Video 06 sentence -> lab word index."""
    words = json.loads((SRC / 'audio' / 'voice.tight.words.json').read_text(encoding='utf-8'))
    levels = json.loads((SRC / 'audio' / 'voice.tight.levels.json').read_text(encoding='utf-8'))
    rate, voice = read_wav(SRC / 'audio' / 'voice.tight.wav')
    sents = sentences(words)
    out_a, out_w, out_l, first_word = [], [], [], {}
    now = 0.0
    for a, b in PIECES:
        w0, w1 = sents[a]['first'], sents[b]['last']
        t0 = max(0.0, words[w0]['start'] - 0.04)
        t1 = words[w1]['end'] + 0.14
        for k in range(a, b + 1):
            first_word[k] = len(out_w) + sents[k]['first'] - w0
        out_w += [{**w, 'start': round(w['start'] - t0 + now, 3), 'end': round(w['end'] - t0 + now, 3)} for w in words[w0:w1 + 1]]
        out_a.append(voice[int(t0 * rate):int(t1 * rate)])
        out_a.append(np.zeros(int(GAP * rate), dtype=np.int16))
        r = levels['rate']
        out_l += levels['levels'][int(t0 * r):int(t1 * r)] + [0] * int(GAP * r)
        now += (t1 - t0) + GAP
    audio = HERE / 'audio'
    audio.mkdir(exist_ok=True)
    with wave.open(str(audio / 'voice.tight.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(np.concatenate(out_a).tobytes())
    (audio / 'voice.tight.words.json').write_text(json.dumps(out_w, ensure_ascii=False), encoding='utf-8')
    (audio / 'voice.tight.levels.json').write_text(json.dumps({'rate': levels['rate'], 'levels': out_l}), encoding='utf-8')
    print(f'narration: {len(PIECES)} pieces, {now:.0f} s')
    return first_word


def copy_pictures(names):
    """Copies the pictures from Video 06 with their licence log entries. Returns name -> file name."""
    src = json.loads((SRC / 'assets' / 'index.json').read_text(encoding='utf-8'))
    data = assets_index.load('motion_lab')
    known = {a['file'] for a in data['assets']}
    (HERE / 'assets' / 'images').mkdir(parents=True, exist_ok=True)
    files = {}
    for n in names:
        entry = next(a for a in src['assets'] if a['file'].startswith(f'assets/images/{n}.'))
        files[n] = Path(entry['file']).name
        if not (HERE / entry['file']).exists():
            shutil.copy(SRC / entry['file'], HERE / entry['file'])
        if entry['file'] not in known:
            data['assets'].append(entry)
    tex = HERE / 'assets' / 'textures'
    tex.mkdir(parents=True, exist_ok=True)
    if not (tex / 'paper.jpg').exists():
        shutil.copy(SRC / 'assets' / 'textures' / 'paper.jpg', tex / 'paper.jpg')
    assets_index.save('motion_lab', data)
    return files


def main():
    first_word = cut_narration()
    # the kit reads the audio and words named in scenes.json
    path = HERE / 'scenes.json'
    old = json.loads(path.read_text(encoding='utf-8'))
    path.write_text(json.dumps({'title': 'Motion lab', 'channel': 'paige', 'audio': 'audio/voice.tight.wav', 'words': 'audio/voice.tight.words.json', 'chapterTag': True, 'scenes': old.get('scenes', [])}, ensure_ascii=False), encoding='utf-8')
    F = copy_pictures([LUJ, BOARD, FIN, HALL, HOOVER, NVHQ, WAFER, DCA, DCX, NIGHT, *BGS])
    v = Video('motion_lab')
    by_first = {s['first']: s['i'] for s in v.sents}

    def A(k):
        return by_first[first_word[k]]

    def T(k, text, at=0.1, **kw):
        return (A(k), 'talk', {'texts': [(text, at)], 'size': 84, 'x': 1440, 'y': 340, **kw})

    rows = [
        # the opening
        ((A(0)), 'kinetic', {'text': 'On Monday, October 26, 2026, Reuters published an analysis with a blunt headline:', 'style': 'marker', 'em': ['Reuters']}),
        ((A(0), 13), 'press', {'pages': [('Reuters', 'In China, the AI bubble has already burst.', '26 Oct 2026')], 'tr': 'cut'}),
        (A(2), 'kinetic', {'text': "Shanghai's STAR 50 index, which tracks the country's biggest artificial intelligence and chip companies,", 'style': 'strips', 'em': ['STAR', '50'], 'f': F[BOARD], 'blur': 10, 'dim': 0.5, 'tr': 'tear'}),
        ((A(2), 15), 'ticker', {'symbol': 'STAR 50 ETF', 'title': 'Since the 30 June peak', 'points': [('30 Jun', 0, 'peak'), ('26 Oct', -41.1, '-41%')], 'unit': '%', 'ats': [0.2, 2.2], 'change': ('-41%', '@forty'), 'source': 'Our calculation, Yahoo Finance', 'full': True, 'tr': 'whip'}),
        (A(3), 'image', {'f': F[BOARD], 'tr': 'flash', 'marks': [('spot', (640, 200, 640, 420), 0.1)], 'stamps': [('$480 BILLION', '@480', 'burst', 960, 560)]}),
        (A(5), 'bubble', {'title': '"Now we see the bubble bursting."', 'steps': [('', 1)], 'ats': [0.1], 'pop': '@bursting', 'source': 'Dong Baozhen, via Reuters', 'full': True, 'tr': 'pixel'}),
        T(9, "Here's what makes it strange.", tr='bucket'),
        # a chapter opener
        (A(27), 'chapter', {'n': 1, 'title': 'The Dream', 'f': F[FIN], 'total': 9, 'tr': 'paint'}),
        T(39, 'Keep that sentence\nin mind.', tr='cut'),
        (A(67), 'gauge', {'title': 'A market that rises, but only slowly', 'zones': [(30, 'Too slow'), (70, 'Slow bull'), (100, 'Too fast')], 'steps': [(50, 'Rise, but only slowly'), (84, 'It rises quickly: sell'), (50, 'Hold the dial steady')], 'ats': ['@rise', '@quickly', '@steady'], 'source': 'Reuters', 'tr': 'scribble', 'stamps': [('Millions of\nordinary people', '@millions', 'sticky', 1640, 700)]}),
        # the shock
        (A(81), 'ticker', {'symbol': 'NVDA', 'title': 'Nvidia, 27 January 2025', 'points': [('Open', 142.02, '$142.02'), ('Close', 118.5, '$118.50')], 'ats': ['@open', '@close'], 'change': ('Nearly -17%', '@seventeen'), 'source': 'Reuters', 'full': True, 'tr': 'slam'}),
        (A(95), 'kinetic', {'style': 'slam', 'em': ['chips.'], 'tr': 'cut'}),
        (A(101), 'host', {'f': [F[HOOVER], F[FIN]], 'ats': [0, '@september'], 'tr': 'doors'}),
        (A(107), 'board', {'title': 'Put the two moves together', 'items': [(F[HOOVER], 'The American government'), (F[NVHQ], 'Nvidia'), 'Chinese regulators', 'Chinese companies'], 'links': [(0, 1, 'stop selling'), (2, 3, 'stop buying')], 'ats': ['@american', '@stopping', '@regulators', '@telling'], 'link_ats': ['@selling', '@buying'], 'tr': 'pixel'}),
        (A(113), 'domino', {'title': 'The investment case', 'steps': ['China needs AI chips', 'Foreign supply restricted', 'Chinese chipmakers get captive customers'], 'ats': ['@needed', '@restricted', '@customer'], 'tr': 'shutter'}),
        # what is under the headline
        (A(128), 'iceberg', {'title': "What didn't make the headlines", 'above': ['Revenue up 453%'], 'below': ['Top five customers: 94%', 'Largest customer: about 80%'], 'ats': [0.2, '@ninety-four', '@largest'], 'dive': '@first', 'source': "Yicai Global, Tom's Hardware", 'full': True, 'tr': 'zoom'}),
        (A(132), 'kinetic', {'style': 'slam', 'em': ['fragile', 'one.'], 'tr': 'cut'}),
        (A(138), 'nest', {'title': 'A year of sales, inside the market value', 'small': ('Sales, 2025', 6.5, '6.5 billion yuan'), 'big': ('Market value', 1000, '1 trillion yuan'), 'verdict': 'About 150 times a year of sales', 'ats': [0.2, '@150'], 'source': 'Our arithmetic from published figures', 'full': True, 'tr': 'wipe'}),
        (A(151), 'receipt', {'title': 'Moore Threads, first day', 'lines': [('Offer price', '114.28 yuan'), ('Trading opened', '650 yuan'), ('It closed', '600.50 yuan'), ('First-day gain', '+425%', '=')], 'ats': [0.1, '@opened', '@closed', '@425'], 'source': 'Yicai', 'box_in': 'drop'}),
        (A(168), 'pile', {'photos': [(F[WAFER], 'These companies sold chips'), (F[DCA], 'Chips go into servers'), (F[DCX], 'Servers go into data centers')], 'ats': [0.1, '@servers', '@data'], 'desk': 'dark', 'tr': 'film'}),
        (A(171), 'kinetic', {'style': 'notebook', 'em': ['customers.'], 'tr': 'cut'}),
        (A(218), 'burn', {'title': 'Free cash flow, June quarter 2026', 'items': [('Tencent', 13.8, '-13.8bn yuan'), ('Alibaba', 44.7, '-44.7bn yuan')], 'ats': ['@firms', '@burning'], 'source': 'Tencent results, Alibaba Form 6-K', 'tr': 'whip'}),
        # the crowd
        (A(226), 'kinetic', {'style': 'over', 'f': F[HALL], 'em': ['Ordinary', 'people'], 'tr': 'shutter'}),
        (A(255), 'stage', {'cast': [{'look': 'plain', 'x': 240, 'pose': 'pointUp', 'keys': [{'at': '@nothing', 'pose': 'sad'}]}, {'look': 'woman', 'x': 480, 'pose': 'cheer', 'keys': [{'at': '@nothing', 'pose': 'sad'}]}, {'look': 'farmer', 'x': 720, 'pose': 'pointUp', 'keys': [{'at': '@nothing', 'pose': 'shocked'}]}, {'look': 'merchant', 'x': 1200, 'pose': 'cheer', 'facing': -1, 'keys': [{'at': '@nothing', 'pose': 'sad'}]}, {'look': 'peasant', 'x': 1440, 'pose': 'pointUp', 'facing': -1, 'keys': [{'at': '@nothing', 'pose': 'facepalm'}]}, {'look': 'plain', 'x': 1680, 'pose': 'cheer', 'facing': -1, 'keys': [{'at': '@nothing', 'pose': 'sad'}]}], 'objects': [{'kind': 'chest', 'x': 960, 'open': True}], 'texts': [('So many people, so few shares', 0.2, 960, 150), ('Most get nothing', '@nothing', 960, 280)], 'tr': 'tear'}),
        (A(258), 'funnel', {'title': 'How a STAR Market sale works', 'stages': ['A fixed price, set before trading', 'Far more applicants than shares', 'Handed out by a lottery', 'Almost everyone gets little or nothing'], 'ats': ['@fixed', '@far', '@lottery', '@almost'], 'tr': 'slam'}),
        (A(263), 'kinetic', {'style': 'marker', 'em': ['lottery', 'ticket,'], 'tr': 'pixel', 'stamps': [('LOTTERY\nTICKET', '@ticket', 'tag', 1500, 880)]}),
        (A(274), 'stairs', {'title': 'First day, listing after listing', 'steps': [('4x',), ('5x',), ('6x',), ('7x',)], 'ats': ['@four', '@five', '@six', '@seven'], 'source': 'Reuters, China Daily and others', 'tr': 'wipe'}),
        (A(275), 'loop', {'title': 'The loop', 'steps': ['Every new IPO soars on day one', 'The next buyers learn where the money is', 'The next IPO is more oversubscribed'], 'center': 'The first day', 'ats': ['@taught', '@money', '@oversubscribed'], 'box_in': 'swing'}),
        (A(285), 'kinetic', {'style': 'chalk', 'em': ['years'], 'tr': 'scribble'}),
        # the top, and the fall
        (A(295), 'jenga', {'title': 'The machine at the top', 'blocks': ['The state wanted AI', 'The chips were scarce', 'The IPOs were exploding', 'Retail investors were borrowing', 'Over half of all trading in one theme'], 'ats': ['@state', '@chips', '@ipos', '@retail', '@half'], 'tremble': '@changed', 'fall': '@single', 'after': 'No single thing did', 'source': 'Reuters, Goldman Sachs', 'full': True, 'tr': 'bucket'}),
        (A(309), 'alerts', {'title': 'The following day', 'items': [('Taiwan', 'Benchmark down more than 6%'), ('Japan', 'Benchmark down 4%'), ('Nasdaq', 'Down one and a half percent')], 'ats': ["@Taiwan's", "@Japan's", '@Nasdaq'], 'source': 'Decrypt', 'tr': 'whip'}),
        (A(327), 'kinetic', {'style': 'slam', 'em': ['Tax', 'bills.'], 'tr': 'cut'}),
        (A(329), 'stairs', {'title': 'CSI 300: ten straight weekly losses', 'steps': [(i,) for i in range(1, 11)], 'down': True, 'ats': [round(0.2 + 0.36 * i, 2) for i in range(10)], 'source': 'Reuters', 'tr': 'zoom'}),
        (A(331), 'kinetic', {'style': 'marker', 'em': ['bear', 'market.'], 'tr': 'flash', 'stamps': [('BEAR MARKET', '@bear', 'burst', 1560, 190)]}),
        (A(350), 'flip', {'front': ('Selling into the rally', 'THE SAME GOVERNMENT'), 'back': ('Buying into the fall', 'THE SAME GOVERNMENT'), 'at': '@buying', 'source': 'Reuters, Bloomberg', 'tr': 'film'}),
        (A(351), 'tug', {'title': 'State money against the market', 'left': 'State-backed funds', 'right': 'The selling', 'steps': [(-0.3, 'Volumes suggested state buying'), (0.75, 'The market kept falling')], 'ats': ['@volumes', '@falling'], 'source': 'Bloomberg Intelligence', 'full': True, 'tr': 'glitch'}),
        (A(358), 'flip', {'front': ('A bubble in the stocks',), 'back': ('A bubble in the technology',), 'at': '@technology', 'tr': 'paint'}),
        (A(410), 'nest', {'title': 'The price war', 'small': ('Your competitor', 3, '3%'), 'big': ('You', 100, '100%'), 'verdict': 'You have a problem', 'ats': [0.2, '@what'], 'source': 'The Star', 'full': True, 'tr': 'shutter'}),
        (A(422), 'stage', {'cast': [{'look': 'merchant', 'x': 480, 'pose': 'present', 'keys': [{'at': '@shovels', 'pose': 'happy'}]}, {'look': 'peasant', 'x': 1440, 'pose': 'stand', 'facing': -1, 'keys': [{'at': '@mine', 'pose': 'sad'}, {'at': '@lost', 'pose': 'facepalm'}]}], 'objects': [{'kind': 'goldPile', 'x': 180}, {'kind': 'vault', 'x': 1740}], 'texts': [('Sells the shovels: +45%', '@shovels', 520, 210), ('The mine: lost four times as much', '@mine', 1330, 330)], 'tr': 'tear'}),
        (A(446), 'scorecard', {'title': 'Side by side, 26 October', 'columns': ('China', 'America'), 'rows': [('Below its record', 'STAR 50: about 40%', 'Nasdaq: about 6%'), ('Price to earnings', 'STAR 50: ~100x', 'Nasdaq 100: ~30x')], 'ats': [0.3, '@six', '@thirty', '@100'], 'source': 'Reuters', 'tr': 'slam'}),
        (A(456), 'donut', {'title': "All trading in China's stocks", 'items': [('In one theme', 57, '57%')], 'ats': [0.3], 'source': 'Goldman Sachs, via Reuters', 'box_in': 'slide'}),
        (A(473), 'endcard', {'title': 'Next: the American side', 'next': 'Is America Next?', 'tr': 'paint'}),
    ]
    # a new blurred picture behind every shot with Paige in it
    planned = [('bg', F[BGS[0]])]
    turn = 0
    for row in rows:
        if row[1] in ('talk', 'host', 'gauge', 'domino', 'receipt', 'burn', 'funnel', 'stairs', 'loop', 'alerts', 'flip', 'scorecard', 'donut', 'stage', 'endcard'):
            turn += 1
            planned.append(('bg', F[BGS[turn % len(BGS)]]))
        planned.append(row)
    v.plan(planned)
    v.write(direct=True, sfx=True)
    sound.make_music('motion_lab', ['tension', 'drive'])


if __name__ == '__main__':
    main()
