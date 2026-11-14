import json,sys,wave
from pathlib import Path
import numpy as np
sys.path.insert(0,"agents/sound")
from history_slots import RATE,mix_slots,mix_bed
voice=np.ones(RATE,dtype=np.float32)*.2
test=np.ones(4800,dtype=np.float32)
t,w,p=mix_slots([{"slot":"gavel","t":0},{"slot":"unknown","t":0},{"kind":"stamp","slot":"gavel","t":.5}],1,{"gavel":"fixture"},{"gavel":test},voice)
assert p==[0] and len(w)==1 and np.max(t)<=.2*10**(-10/20)+1e-7
silent,_,p=mix_slots([{"slot":"gavel","t":0}],1,{},{});assert not p and not silent.any()
v=np.zeros(RATE*6);v[RATE*3:]=.2;b=np.zeros_like(v);mix_bed(b,test,v,0,len(v),-30);assert abs(20*np.log10(b[RATE*4]/b[RATE*2])+12)<.01
with wave.open('out/history_format/T16/silent_default_60s.wav') as f:assert f.getnframes()==RATE*60 and not any(f.readframes(f.getnframes()))
print('Silence, unknown and forbidden slots, effect headroom, -12dB ducking and 60s demo verified.')
from history_sfx import load_table, plan
from tempfile import TemporaryDirectory
table = load_table()
assert table and all(slot is None for slot in table.values())
with TemporaryDirectory() as tmp:
    config = Path(tmp) / "slots.json"
    config.write_text(json.dumps({"slots": {"engine": "motor.wav", "page": "paper.wav"}}))
    table = load_table(config)
    cues = [{"kind": "engine", "t": 0}, {"kind": "scroll_wipe", "t": 1},
            {"kind": "scroll_wipe", "t": 2}, {"kind": "slam_text", "t": 3}]
    placed, skipped = plan(cues, table)
    assert [e["slot"] for e in placed] == ["engine", "page"] and len(skipped) == 2
    samples, _, played = mix_slots(placed, 4, {"engine": "missing.wav"}, {})
    assert not played and not samples.any()
print("Checked exported defaults, owner assignments, transition spacing and absent files.")
