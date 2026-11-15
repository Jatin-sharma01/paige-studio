"""Compare default vs speech-aware automatic SFX over an existing short clip.

Usage: python cli/editorialExcerptProof.py PROJECT START DURATION CLIP
Run the normal short clip command first with the same start and duration.
Outputs only to out/. The project and its authored cues are read-only.
"""
import copy
from datetime import datetime, timezone
import json
import math
from pathlib import Path
import re
import subprocess
import sys
import uuid
from unittest.mock import patch
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'agents/sound'))
import sound

if len(sys.argv)!=5:raise SystemExit(__doc__)
project,from_arg,duration_arg,clip_arg=sys.argv[1:]
start,duration=float(from_arg),float(duration_arg)
if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_-]*',project) or not math.isfinite(start) or start<0 or not 1<=duration<=15:
    raise ValueError('Choose a project, nonnegative start and 1–15s excerpt')
directory=(ROOT/'projects'/project).resolve()
clip=Path(clip_arg).resolve()
if not directory.is_relative_to(ROOT/'projects') or not clip.is_relative_to(ROOT/'out'/project):
    raise ValueError('Use the project and its matching clip inside out/PROJECT')
length=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(clip)],text=True))
if abs(length-duration)>.1:raise ValueError('Clip duration does not match the requested excerpt')
base=json.loads((directory/'scenes.json').read_text(encoding='utf-8'))
scenes=[copy.deepcopy(s) for s in base['scenes'] if start<=s['start'] and s['end']<=start+duration]
if not scenes:raise ValueError('Include at least one complete shot in the short excerpt')
for scene in scenes:
    scene['start']-=start;scene['end']-=start
    scene.pop('sfx',None)  # proof copy only, never alter authored production cues
out=(ROOT/'out'/project/'editorial_sound_proof'/(datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')+'-'+uuid.uuid4().hex[:8])).resolve()
if not out.is_relative_to(ROOT/'out'):raise ValueError('Proof destination is outside out/')
(out/'audio').mkdir(parents=True,exist_ok=False);(out/'assets').mkdir()
(out/'assets/index.json').write_text('{"assets":[]}',encoding='utf-8')
def extract(source,destination):
    path=(directory/source).resolve()
    if not path.is_relative_to(directory):raise ValueError('Audio source escapes project')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',str(start),'-i',str(path),'-t',str(duration),'-vn','-c:a','pcm_s16le',str(out/destination)],check=True)

extract(base['audio'],'audio/voice.wav')
doc={'audio':'audio/voice.wav','fps':base.get('fps',30),'scenes':scenes}
if base.get('music'):
    extract(base['music'],'audio/music.wav');doc['music']='audio/music.wav'
results={}
with patch.object(sound.assets_index,'project_dir',return_value=out):
    sound.make_pack('excerpt-proof')
    for key in ['default','speech_aware']:
        mix=copy.deepcopy(doc)
        if key=='default':result={'placed':sound.place_scenes(mix['scenes'])}
        else:result=sound.place_document(out,mix)
        if not result['placed']:raise ValueError('This excerpt has no automatic effect candidates')
        sound._write_document(out/'scenes.json',mix)
        sound.mix('excerpt-proof',out/f'{key}.wav')
        _,audio=sound._read_wav(out/f'{key}.wav')
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(clip),'-i',str(out/f'{key}.wav'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-t',str(duration),'-shortest',str(out/f'{key}.mp4')],check=True)
        results[key]={**result,'mixedPeak':float(np.max(np.abs(audio))),
            'cues':[{'scene':s['id'],**c} for s in mix['scenes'] for c in s.get('sfx',[])]}
first,second=results['default']['cues'],results['speech_aware']['cues']
assert len(first)==len(second)
for a,b in zip(first,second):
    assert (a['scene'],a['file'],a['at'])==(b['scene'],b['file'],b['at']) and b['volume']<=a['volume']
report={'project':project,'start':start,'duration':duration,'readOnly':True,'narration':'original extracted excerpt',
    'scenes':[s['id'] for s in scenes],'mixes':results,'humanListeningReview':'pending',
    'limits':'Both use the same existing short-clip frames and original voice/music. Automatic-only proof rebuilds cues in complete excerpt shots; authored production cues and global budget context outside the excerpt are not changed/tested.'}
(out/'report.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
print(out)
