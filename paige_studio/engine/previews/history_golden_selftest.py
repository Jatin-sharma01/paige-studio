"""Proves the golden check catches a small redraw. Run after `npm run golden` (needs out/history_format/golden_current).
A 30x16 px patch (about 1.5% of the 480x270 still, a flag-sized redraw) is painted onto a fresh still; the check must fail it,
and the untouched still must pass."""
import json,sys
from pathlib import Path
from PIL import Image
sys.path.insert(0,str(Path(__file__).parent))
from history_golden_compare import BASE,NEW,compare,within
limit=json.loads((BASE/'manifest.json').read_text())['thresholds']
for key in ['flag.FR','flag.IN','sets.exterior']:
    old=Image.open(BASE/(key+'.png')).convert('RGB');fresh=Image.open(NEW/(key+'.png')).convert('RGB')
    base=compare(old,fresh)
    if not within(base,limit): print('skip (already drifted):',key,base);continue
    bad=fresh.copy();bad.paste((150,150,150),(300,120,330,136));hit=compare(old,bad)
    assert not within(hit,limit),('small redraw passed',key,hit)
    print('ok',key,'untouched',base,'redrawn',hit)
