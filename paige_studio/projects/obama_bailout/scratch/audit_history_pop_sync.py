import json,sys,wave
from pathlib import Path
import numpy as np
root=Path(__file__).resolve().parents[3]
sys.path.insert(0,str(root/'agents/sound'))
import sound
report=json.loads((root/'out/obama_bailout/history_sfx_report.json').read_text())
with wave.open(str(root/'projects/obama_bailout/audio/history_sfx.wav'),'rb') as f:
    rate=f.getframerate(); pcm=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2')
checks=[]
for cue in report['placed_cues']:
    if cue['sound']!='pop':continue
    ref=(np.clip(sound.render('pop')*cue['volume'],-1,1)*32767).astype(np.int16)
    start=int(cue['t']*rate)
    delta=min(range(-4,5),key=lambda d:np.mean((pcm[start+d:start+d+len(ref)].astype(float)-ref)**2))
    checks.append({'shot':cue['shot'],'cue':cue['t'],'offset_samples':delta})
assert all(c['offset_samples']==0 for c in checks),checks
result={'checked_pops':len(checks),'rate':rate,'max_offset_samples':max(abs(c['offset_samples']) for c in checks),'checks':checks}
(root/'projects/obama_bailout/review/owner_sound_sync.json').write_text(json.dumps(result,indent=2))
print(f"Verified {len(checks)} paper taps: all placed at their word cue, zero sample offset at {rate} Hz.")
