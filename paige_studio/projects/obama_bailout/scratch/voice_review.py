import json
import sys
from pathlib import Path
sys.path[:0]=['agents/voice','agents/align']
from voice import say,config,alive
from align import transcribe,match_script

out=Path('out/obama_bailout/voice_review')
out.mkdir(parents=True,exist_ok=True)
cfg=config('obama_bailout')
print(alive(),flush=True)
lines=[
 'On the morning of November 10, 2016, Donald Trump walked into the West Wing of the White House. He sat down in a gold armchair opposite Barack Obama in the Oval Office. Trump wore a dark suit and a red tie.',
 'Factory orders collapsed. Commercial paper dried up. The Bureau of Labor Statistics reported nonfarm payrolls shrinking at an alarming pace. Hundreds of thousands of jobs disappeared in October. The losses accelerated in November and stayed high in December.',
]
takes=[(line,out/f'passage_{i}_speed_{speed}.wav',speed) for i,line in enumerate(lines,1) for speed in (1.1,1.2)]
for line,wav,speed in takes:
    if not wav.exists():
        say(line,wav,cfg['profile_id'],speed,64)
results=[]
for line,wav,_ in takes:
    words,_,duration=transcribe(wav,'large-v3',False,'')
    ratio,issues=match_script(words,line.split())
    gaps=[float(b['start']-a['end']) for a,b in zip(words,words[1:])]
    record={'file':wav.name,'reference':line,'transcript':' '.join(w['word'] for w in words),
            'duration':round(float(duration),2),'scriptMatch':round(float(ratio),3),
            'gapsOverHalfSecond':sum(g>.5 for g in gaps),'longestGap':round(max(gaps,default=0),2),'diff':issues}
    results.append(record)
    print(json.dumps(record),flush=True)
    (out/'results.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
