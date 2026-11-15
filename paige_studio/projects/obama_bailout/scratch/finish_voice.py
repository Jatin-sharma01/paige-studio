import json
import math
import subprocess
import sys
import wave
from pathlib import Path
import numpy as np

STUDIO = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(STUDIO/'agents/align'))
from align import transcribe

HERE = Path(__file__).resolve().parent.parent
AUDIO = HERE/'audio'
TAKES = AUDIO/'final_takes'
RATE = 24000
PATCHES = [
    ('handover', 23.69, 30.86, 23.83, 30.54,
     'The White House was preparing to hand over power. The two men represented very different visions for the country.'),
    ('crowd', 39.52, 44.86, 39.77, 43.62,
     'Thousands packed the park and the streets around it.'),
    ('question_full', 75.26, 85.90, 75.37, 85.62,
     'How did a presidency that began with crowds cheering for national unity end with Donald Trump sitting in that armchair?'),
    ('payroll', 1392.24, 1402.075, 1392.43, 1401.97,
     'Hundreds of thousands of jobs disappeared in October. The losses accelerated in November and stayed high in December.'),
]

def read(path):
    with wave.open(str(path),'rb') as f:
        assert (f.getframerate(), f.getnchannels(), f.getsampwidth()) == (RATE, 1, 2), path
        return np.frombuffer(f.readframes(f.getnframes()), dtype='<i2').copy()

def write(path, samples):
    with wave.open(str(path),'wb') as f:
        f.setparams((1,2,RATE,0,'NONE','not compressed'))
        f.writeframes(samples.astype('<i2').tobytes())

def rms(samples):
    blocks = np.asarray(samples[:len(samples)//480*480], dtype=np.float64).reshape(-1,480)
    return max(1,np.percentile(np.sqrt(np.mean(blocks**2,axis=1)),80))

def fit(name, start, end, a, b, narration, samples):
    raw = read(TAKES/(name+'.wav'))
    envelope = np.max(np.abs(raw[:len(raw)//120*120].astype(float).reshape(-1,120)),axis=1)
    active = np.flatnonzero(envelope > 180)
    trim = raw[max(0,(active[0]-7)*120):min(len(raw),(active[-1]+8)*120)]
    target = round((b-a)*RATE)
    # Keep the same narration rate where possible. The 75s pickup leads into the next cut.
    tempo = len(trim)/target
    rendered = subprocess.check_output(['ffmpeg','-v','error','-f','s16le','-ar',str(RATE),'-ac','1',
        '-i','pipe:0','-af',f'atempo={tempo:.7f}','-f','s16le','pipe:1'],input=trim.tobytes())
    take = np.frombuffer(rendered,dtype='<i2')[:target].astype(float)
    dest = samples[round(start*RATE):round(end*RATE)]
    gain = np.clip(rms(dest)/rms(take),.65,1.6)
    take *= gain
    fade = 288
    ramp = np.linspace(0,1,fade)
    take[:fade] *= ramp
    take[-fade:] *= ramp[::-1]
    dest[fade:-fade] = 0
    dest[:fade] = dest[:fade] * ramp[::-1]
    dest[-fade:] = dest[-fade:] * ramp
    offset = round(a*RATE)
    take = np.clip(take,-32767,32767).astype('<i2')
    samples[offset:offset+len(take)] = take
    cue = TAKES/(name+'.aligned.wav')
    write(cue,take)
    heard,_,_ = transcribe(cue,'small.en',False,narration)
    assert len(heard) >= len(narration.split())*.84, (name,heard)
    for word in heard:
        word.pop('p',None)
        word['start'] = round(a+word['start'],3)
        word['end'] = round(a+word['end'],3)
    print(name, f'{tempo=:.2f} {gain=:.2f}', ' '.join(w['word'] for w in heard),flush=True)
    return heard

def main():
    samples = read(AUDIO/'voice.tight.wav')
    words = json.loads((AUDIO/'voice.tight.words.json').read_text(encoding='utf-8'))
    for name,start,end,a,b,narration in PATCHES:
        heard = fit(name,start,end,a,b,narration,samples)
        words = [w for w in words if not start <= (w['start']+w['end'])/2 < end]+heard
    words.sort(key=lambda w:w['start'])
    write(AUDIO/'voice.final.wav',samples)
    (AUDIO/'voice.final.words.json').write_text(json.dumps(words,indent=1,ensure_ascii=False)+'\n',encoding='utf-8')
    baseline = json.loads((AUDIO/'voice.tight.levels.json').read_text(encoding='utf-8'))
    values=np.asarray(samples[:len(samples)//240*240],dtype=np.float32).reshape(-1,240)/32768
    energy=np.sqrt(np.mean(values**2,axis=1))
    top=max(float(np.percentile(energy,98)),.0001)
    for _,start,end,*_ in PATCHES:
        a,b=round(start*100),round(end*100)
        baseline['levels'][a:b]=[round(float(v),3) for v in np.clip(energy[a:b]/top,0,1)]
    (AUDIO/'voice.final.levels.json').write_text(json.dumps(baseline),encoding='utf-8')

if __name__ == '__main__':
    main()
