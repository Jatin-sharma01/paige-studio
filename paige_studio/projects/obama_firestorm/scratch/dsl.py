# Small helpers so each chapter file reads as a shot list. build_beats.py joins the chapters into beats.json.
FEMALE = {'pelosi', 'beaton', 'sweet', 'palin', 'snowe', 'coakley', 'woman'}


def _at(v):
    return '@' + v if isinstance(v, str) and not v.startswith('@') and not v.startswith('mark:') else v


def _look(l):
    return 'standin:' + l[1:] if l.startswith('@') else 'pack:' + l[2:] if l.startswith('p:') else l


def _walk(v):
    if isinstance(v, dict):
        return {kk: (_at(x) if kk in ('at', 'until', 'pulseAt') else _walk(x)) for kk, x in v.items()}
    if isinstance(v, (list, tuple)):
        return [_walk(x) for x in v]
    return v


def A(look, x, face=None, facing=None, keys=None, act=None, **k):
    a = {'look': _look(look), 'x': x}
    if look.startswith('@') and look[1:] in FEMALE:
        a['variant'] = 'female'
    if face:
        a['face'] = face
    if facing:
        a['facing'] = facing
    if keys:
        a['keys'] = [dict(kk, at=_at(kk['at'])) for kk in keys]
    if act:
        a['actions'] = [{'at': _at(at), 'do': do, **({'with': w[0]} if w else {})} for (at, do, *w) in act]
    a.update(k)
    return a


def K(at, pose=None, face=None):
    d = {'at': at}
    if pose:
        d['pose'] = pose
    if face:
        d['face'] = face
    return d


def L(at, text, tone=None, caps=False, **k):
    d = {'at': _at(at), 'text': text}
    if tone:
        d['tone'] = tone
    if caps:
        d['caps'] = True
    d.update(k)
    return d


def _base(frm, k):
    d = {'from': frm}
    if 'spot' in k:
        at, to, *fr = k.pop('spot')
        d['spotlight'] = {'at': _at(at), 'to': to, **({'from': fr[0]} if fr else {})}
    if 'cam' in k:
        d['camera'] = {'move': 'push', 'amount': k.pop('cam')}
    for key in ('date', 'out', 'gag', 'tags', 'marks'):
        if key in k:
            d[key] = _walk(k.pop(key))
    return d


def sc(frm, set, actors=(), labels=(), **k):
    d = _base(frm, k)
    d.update(template='scene', set=set)
    if actors:
        d['actors'] = list(actors)
    if labels:
        d['labels'] = list(labels)
    d.update(_walk(k))
    return d


def E(kind, at=None, **k):
    d = {'kind': kind, **k}
    if at is not None:
        d['at'] = _at(at)
    return d


def st(frm, *ex, pose=None, brows=None, pills=(), stamps=(), **k):
    d = _base(frm, k)
    d.update(template='studio', exhibits=list(ex))
    if pose:
        d['poses'] = [{'at': _at(a), 'pose': p} for a, p in pose]
    if brows:
        d['brows'] = [{'at': _at(a), 'brows': b} for a, b in brows]
    if pills:
        d['pills'] = [{'text': t, 'at': _at(a)} for a, t in pills]
    if stamps:
        d['stamps'] = [{'text': t, 'at': _at(a)} for a, t in stamps]
    d.update(_walk(k))
    return d


def xp(frm, kind, heading=None, **k):
    for key in ('turn', 'start'):
        if key in k and not isinstance(k[key], dict):
            k[key] = {'at': k[key]}
    d = _base(frm, k)
    d.update(template='explain', kind=kind)
    if heading:
        d['heading'] = heading
    d.update(_walk(k))
    return d


def ch(frm, type, heading=None, **spec):
    d = _base(frm, spec)
    d.update(template='explain', kind='chart', chart={'type': type, **_walk(spec)})
    if heading:
        d['heading'] = heading
    return d


def txt(frm, type, **c):
    d = _base(frm, c)
    d.update(template='card', kind='text', card={'type': type, **_walk(c)})
    return d


def doc(frm, type, **c):
    d = _base(frm, c)
    d.update(template='card', kind='document', doc={'type': type, **_walk(c)})
    return d


def med(frm, type, **c):
    d = _base(frm, c)
    d.update(template='card', kind='media', media={'type': type, **_walk(c)})
    return d


def photo(frm, file, caption=None, at=None, **k):
    d = _base(frm, k)
    d.update(template='card', kind='photo', file='assets/' + file)
    if caption:
        d['caption'] = caption
    if at:
        d['at'] = _at(at)
    d.update(_walk(k))
    return d


CHAPTERS = ['Contracts', 'Insurance', 'Interruption', 'The claim', 'Two words', 'Sixty votes', 'The seat', 'The law']


def chap(frm, index, title):
    return {'from': frm, 'template': 'chapter', 'chapters': CHAPTERS, 'index': index, 'title': title}


def mp(frm, center, width, to=None, **k):
    d = _base(frm, k)
    view = {'from': {'center': center, 'width': width}}
    if to:
        view['to'] = {'center': to[0], 'width': to[1]}
    d.update(template='map', terrain='us', host=True, view=view)
    d.update(_walk(k))
    return d


def crowd(count, layout='rows', mood='calm', looks=None, **k):
    d = {'count': count, 'layout': layout, 'mood': mood,
         'looks': [{'look': 'pack:' + l, 'weight': 1} for l in (looks or ['voter_old', 'voter_young', 'retiree', 'worker_blue_collar', 'teacher', 'nurse'])]}
    d.update(_walk(k))
    return d


# The bill's route. A stop gets its name only once the script has reached it; stops still ahead are empty rings.
STOPS = [('White House', 'the plan'), ('House bill', 'H.R. 3200'), ('Senate panel', '14 to 9'), ('House vote', '220 to 215'),
         ('Senate vote', '60 to 39'), ('House again', '219 to 212'), ('signed', 'March 23')]


def route(frm, done, to=None, at=None, note=None, shut=None, heading='the route of the bill', **k):
    reach = max(done, to if to is not None else done)
    stops = []
    for i, (lab, sub) in enumerate(STOPS):
        if i <= reach:
            s = {'label': lab, 'sub': sub, 'state': 'done' if i <= done else 'ahead'}
            if i > done and at:
                s['at'] = at
            stops.append(s)
        else:
            stops.append({'label': '', 'state': 'ahead'})
    if shut is not None:
        stops[shut[0]] = {'label': shut[1], 'sub': shut[2], 'state': 'shut', 'at': shut[3]}
    tok = {'from': done}
    if to is not None:
        tok.update(to=to, at=at or 0.5)
    if note:
        k['banner'] = {'text': note[1], 'at': note[0]}
    return xp(frm, 'route', heading, stops=stops, token=tok, **k)
