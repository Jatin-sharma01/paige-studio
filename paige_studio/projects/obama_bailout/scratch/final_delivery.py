"""Finalize the locally rendered Episode 13 file with the measured audio master."""
import hashlib
import json
import os
import subprocess
import time
import uuid
from pathlib import Path

STUDIO = Path(__file__).resolve().parents[3]
PROJECT = STUDIO/'projects/obama_bailout'
OUT = STUDIO/'out/obama_bailout'
QA = OUT/'final_edit'
RENDER = OUT/'obama_bailout.mp4'
FINAL = STUDIO.parent/json.loads((PROJECT/'release.json').read_text(encoding='utf-8'))['folder']/'final'
EXPECTED_FRAMES = 86265
INTRO_SECONDS = 85.9

def probe(file):
    return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format',
                                              '-of','json',str(file)]))

def check_main(info,mastered):
    video = next(s for s in info['streams'] if s['codec_type']=='video')
    audio = next(s for s in info['streams'] if s['codec_type']=='audio')
    assert video['codec_name']=='h264' and (video['width'],video['height'])==(1920,1080)
    assert video['avg_frame_rate']=='30/1' and int(video['nb_frames'])==EXPECTED_FRAMES
    assert audio['codec_name']=='aac'
    if mastered:
        assert audio['sample_rate']=='48000'
        assert abs(float(audio['duration'])-float(video['duration']))<.05
    return video,audio

def replace_by_link(source,dest):
    tmp=dest.with_name(f'{dest.stem}.delivery-{uuid.uuid4().hex}{dest.suffix}')
    os.link(source,tmp)
    os.replace(tmp,dest)

def wait_for_export():
    start=time.monotonic()
    while time.monotonic()-start<7200:
        log=(QA/'render.log').read_text(encoding='utf-8',errors='replace')
        if 'A chunk failed to render' in log or 'A piece failed to render' in log:
            raise RuntimeError('Render failed. Inspect render.log before starting delivery.')
        if 'Encoded 86265/86265' in log and 'Published ' in log:
            props=json.loads((OUT/'props.json').read_text(encoding='utf-8'))
            if props.get('hostArt')=='original' and RENDER.is_file():
                return
        time.sleep(12)
    raise TimeoutError('Full render did not complete within two hours.')

def main():
    wait_for_export()
    job=uuid.uuid4().hex[:10]
    raw=QA/f'pre_master.{job}.mp4'
    master=QA/f'mastered.{job}.mp4'
    print('Original-host export complete. Checking streams and attaching the measured audio master.',flush=True)
    check_main(probe(RENDER),mastered=False)
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(RENDER),'-i',str(QA/'delivery.m4a'),
        '-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',str(master)],check=True)
    info=probe(master)
    video,audio=check_main(info,mastered=True)
    (QA/'master.ffprobe.json').write_text(json.dumps(info,indent=2),encoding='utf-8')
    with (QA/'decode_and_loudness.log').open('w',encoding='utf-8') as log:
        subprocess.run(['ffmpeg','-hide_banner','-nostats','-xerror','-threads','8',
            '-progress',str(QA/'decode.progress.txt'),'-i',str(master),'-map','0:v:0','-map','0:a:0',
            '-af','ebur128=peak=true:framelog=verbose','-f','null','NUL'],stderr=log,check=True)
    os.link(RENDER,raw)
    replace_by_link(master,RENDER)
    replace_by_link(master,FINAL/RENDER.name)
    preview=QA/f'intro_master.{job}.mp4'
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(master),'-t',str(INTRO_SECONDS),
                    '-map','0:v:0','-map','0:a:0','-c','copy','-movflags','+faststart',str(preview)],check=True)
    replace_by_link(preview,FINAL/'intro_preview.mp4')
    with master.open('rb') as f:
        digest=hashlib.file_digest(f,'sha256').hexdigest()
    report={
        'file':str(FINAL/RENDER.name),'sha256':digest,'bytes':master.stat().st_size,
        'videoFrames':int(video['nb_frames']),'durationSeconds':float(video['duration']),
        'videoSize':[video['width'],video['height']],'fps':video['avg_frame_rate'],
        'audioSampleRate':int(audio['sample_rate']),'fullDecode':'passed',
        'sceneManifestSha256':hashlib.sha256((PROJECT/'scenes.json').read_bytes()).hexdigest(),
    }
    (QA/'delivery.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(report,indent=2),flush=True)

if __name__=='__main__':
    main()
