"""Short names for the plan rows (plan_a/b/c.py). A picture is named by its request name, no extension: F() finds the file."""
from pathlib import Path

ASSETS = Path(__file__).resolve().parent / 'assets'
# stand-ins while a request is still open (remove the entry when the real file arrives)
FALLBACK = {'muiron_portrait': 'arcole_bridge_gros_closeup'}
_files = {}
for folder in ('images', 'documents', 'maps'):
    for p in (ASSETS / folder).glob('*'):
        _files[p.stem] = p.name


def F(x):
    if isinstance(x, (list, tuple)):
        return [F(i) for i in x]
    key = x.rsplit('.', 1)[0] if x.endswith(('.jpg', '.png', '.jpeg')) else x
    if key not in _files and key in FALLBACK and FALLBACK[key] in _files:
        print(f'  warning: {key} is not downloaded yet; using {FALLBACK[key]}')
        key = FALLBACK[key]
    if key not in _files:
        raise SystemExit(f'No picture named {x}')
    return _files[key]


def im(s, f, cap=None, host=False, **k):          # full-frame picture(s), over a blur
    return (s, 'image', {'f': F(f), **({'cap': cap} if cap else {}), **({'host': True} if host else {}), **k})


def ho(s, f, cap=None, **k):                       # Paige beside a picture
    return (s, 'host', {'f': F(f), **({'cap': cap} if cap else {}), **k})


def pr(s, f, cap=None, **k):                       # portrait as a paper print
    return (s, 'print', {'f': F(f), **({'cap': cap} if cap else {}), **k})


def dc(s, f, cap=None, **k):                       # document, full frame
    return (s, 'document', {'f': F(f), **({'cap': cap} if cap else {}), **k})


def hd(s, f, **k):                                 # Paige beside a document
    return (s, 'hdoc', {'f': F(f), **k})


def kin(s, text=None, em=None):
    return (s, 'kinetic', {**({'text': text} if text else {}), **({'em': em} if em else {})})


def cl(s, card, sub=None, **k):                    # Paige close, words in the box
    return (s, 'close', {'card': card, **({'sub': sub} if sub else {}), **k})


def ch(s, n, title, f):
    return (s, 'chapter', {'n': n, 'title': title, 'f': F(f)})


def gl(s, to, width, **k):
    return (s, 'globe', {'to': to, 'width': width, **k})


def mp(s, center, width, **k):                     # 2D painted map
    return (s, 'map', {'center': center, 'width': width, **k})


def qt(s, by, year=None, text=None, **k):          # documented quote
    return (s, 'quote', {'by': by, **({'year': year} if year else {}), **({'text': text} if text else {}), **k})


def st(s, items, title='', **k):
    return (s, 'stats', {'items': items, 'title': title, **k})


def li(s, items, title='', **k):
    return (s, 'list', {'items': items, 'title': title, **k})


def life(s, events, title='', **k):
    return (s, 'life', {'events': events, 'title': title, **k})


def vs(s, left, right, rows, title='', **k):
    return (s, 'versus', {'left': left, 'right': right, 'rows': rows, 'title': title, **k})


def cn(s, title, to, **k):
    return (s, 'counter', {'title': title, 'to': to, **k})


def stage(s, note, cast, **k):
    return (s, 'stage', {'note': note, 'cast': cast, **k})


# Napoleon on a stage is the soldier look with a caption over his head; the others get their own looks
NAP = lambda x=700, **k: {'look': 'soldier', 'x': x, **k}  # noqa: E731

# places [lon, lat]
CORSICA, AJACCIO, BRIENNE, VALENCE, PARIS = [9.0, 42.1], [8.74, 41.92], [4.53, 48.39], [4.89, 44.93], [2.35, 48.86]
TOULON, NICE, LODI, MILAN, MANTUA = [5.93, 43.12], [7.27, 43.70], [9.50, 45.31], [9.19, 45.46], [10.79, 45.16]
ALEXANDRIA, CAIRO, GIZA, ABOUKIR, JAFFA, ACRE, MALTA = [29.92, 31.2], [31.24, 30.04], [31.13, 29.98], [30.07, 31.32], [34.75, 32.05], [35.07, 32.93], [14.51, 35.90]
STBERNARD, MARENGO, AUSTERLITZ, ULM, VIENNA = [7.17, 45.87], [8.67, 44.89], [16.76, 49.14], [9.99, 48.40], [16.37, 48.21]
JENA, BERLIN, EYLAU, FRIEDLAND, TILSIT = [11.58, 50.93], [13.40, 52.52], [20.64, 54.38], [21.0, 54.45], [21.88, 55.08]
LISBON, MADRID, BAYONNE, BAILEN = [-9.14, 38.72], [-3.70, 40.42], [-1.47, 43.49], [-3.78, 38.10]
NIEMEN, BORODINO, MOSCOW, BEREZINA, LEIPZIG = [24.0, 54.9], [35.82, 55.52], [37.62, 55.75], [28.3, 54.5], [12.37, 51.34]
FONTAINEBLEAU, ELBA, GOLFE_JUAN, GRENOBLE, WATERLOO, LIGNY, HELENA = [2.70, 48.40], [10.27, 42.78], [7.07, 43.56], [5.72, 45.19], [4.41, 50.68], [4.57, 50.51], [-5.72, -15.96]
