"""Generate a12s synthetic audiovisual proof, not real narration or an episode."""
import json
from pathlib import Path
import subprocess
import sys
from unittest.mock import patch
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'agents/sound'))
import sound

out=ROOT/'out/editorial_sound'
(out/'audio').mkdir(parents=True,exist_ok=True)
(out/'assets').mkdir(exist_ok=True)
if not (out/'assets/index.json').exists():
    (out/'assets/index.json').write_text('{"assets":[]}',encoding='utf-8')
for case in ['receipt','flow']:
    if not (ROOT/f'out/template_quality/{case}.mp4').exists():
        raise SystemExit('Run npm run templateproof first (synthetic receipt and flow clips required)')
rate=16000;t=np.arange(rate*12)/rate
# Harmonic test tone with deliberate quiet periods; never synthesize a new voice.
envelope=.5+.5*np.sin(2*np.pi*t/1.8)
voice=(.04*np.sin(2*np.pi*180*t)+.012*np.sin(2*np.pi*360*t))*envelope
voice[(t>4.2)&(t<5.4)]=0
sound._write_wav(out/'audio/test_tone.wav',voice,rate)
document={'title':'Synthetic editorial sound QA','audio':'audio/test_tone.wav','scenes':[
    {'id':'receipt','start':0,'end':6,'layout':'full','layers':[{'layer':'receipt','times':[.3,1.8,3.2]}]},
    {'id':'flow','start':6,'end':12,'layout':'full','layers':[{'layer':'flow','times':[1,3]}]}]}
with patch.object(sound.assets_index,'project_dir',return_value=out):
    sound.make_pack('synthetic-proof')
    with sound.project_write(out):
        result=sound.place_document(out,document)
        sound._write_document(out/'scenes.json',document)
    sound.mix('synthetic-proof',out/'mix.wav')
_,mixed=sound._read_wav(out/'mix.wav')
assert np.max(np.abs(mixed))<.98
banner=Image.new('RGBA',(960,48),'#111318');draw=ImageDraw.Draw(banner)
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',20)
draw.text((12,11),'AUDIO QA: TEST TONES + OWN SFX / NOT HUMAN NARRATION',font=font,fill='white')
banner.save(out/'label.png')
concat=out/'concat.txt'
concat.write_text(''.join("file '"+(ROOT/f'out/template_quality/{case}.mp4').as_posix()+"'\n" for case in ['receipt','flow']),encoding='utf-8')
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',str(concat),'-i',str(out/'mix.wav'),'-i',str(out/'label.png'),'-filter_complex','[0:v][2:v]overlay=0:0[v]','-map','[v]','-map','1:a','-t','12','-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-c:a','aac',str(out/'editorial_sound.mp4')],check=True)
(out/'report.json').write_text(json.dumps({**result,'syntheticToneNotNarration':True,'mixedPeak':float(np.max(np.abs(mixed))),'humanListeningReview':'pending','limits':'RMS ceiling only; not perceptual loudness. Real narration/editorial sequence review still required.'},indent=2)+'\n',encoding='utf-8')
print(out/'editorial_sound.mp4')
