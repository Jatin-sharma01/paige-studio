"""Actual WAV metering, writer guards and final-choice ordering; no episode edit."""
import copy
import json
from pathlib import Path
import shutil
import sys
import tempfile
from unittest.mock import patch
import numpy as np
import sound

root = Path(tempfile.mkdtemp(prefix='paige-editorial-sound-')).resolve()
try:
    (root/'audio').mkdir()
    (root/'assets/sfx').mkdir(parents=True)
    (root/'assets/index.json').write_text('{"assets":[]}', encoding='utf-8')
    rate=8000
    clock=np.arange(rate*8)/rate
    voice=np.where(clock<1.75,.04,.08)*np.sin(2*np.pi*180*clock)
    sound._write_wav(root/'audio/voice.wav', voice, rate)
    effect=.7*np.sin(2*np.pi*650*np.arange(rate//4)/rate)
    for name in sound.SOUNDS:sound._write_wav(root/f'assets/sfx/{name}.wav', effect, rate)
    manual={'file':'assets/sfx/clack.wav','at':0,'volume':.4}
    base={'audio':'audio/voice.wav','scenes':[
        {'id':'auto','template':'full-stairs','layout':'full','start':0,'end':4,'note':'fixture',
         'layers':[{'layer':'stairs','times':[.5,2.5]}]},
        {'id':'manual','template':'full-stairs','layout':'full','start':4,'end':6,'note':'fixture','layers':[],'sfx':[manual]},
        {'id':'silent','template':'full-stairs','layout':'full','start':6,'end':8,'note':'fixture',
         'layers':[{'layer':'stairs','times':[.5]}],'sfx':[]}]}
    document=copy.deepcopy(base)
    result=sound.place_document(root, document)
    assert result=={'placed':2,'speechMetered':2,'voiceAvailable':True}, result
    for cue in document['scenes'][0]['sfx']:
        actual=np.sqrt(np.mean(effect**2))*cue['volume']
        start=round(cue['at']*rate)
        speech=voice[start:start+len(effect)]
        assert actual <= np.sqrt(np.mean(speech**2))*10**(-12/20)+1e-5
        assert np.max(np.abs(effect))*cue['volume'] <= .120001
    first,second=document['scenes'][0]['sfx']
    assert 1.95<second['volume']/first['volume']<2.05,'Meter used a whole-file level instead of the local speech'
    assert document['scenes'][1]['sfx']==[manual] and document['scenes'][2]['sfx']==[]
    repeated=copy.deepcopy(document)
    assert sound.place_document(root, repeated)['placed']==0 and repeated==document
    # Quiet input and a missing voice must never increase a default gain.
    no_voice=copy.deepcopy(base);no_voice['audio']='audio/missing.wav'
    assert not sound.place_document(root,no_voice)['voiceAvailable']
    assert all(c['volume']<=sound.SOUNDS[Path(c['file']).stem][1] for c in no_voice['scenes'][0]['sfx'])
    (root/'audio/unsupported.wav').write_bytes(b'not a PCM file')
    unsupported=copy.deepcopy(base);unsupported['audio']='audio/unsupported.wav'
    assert not sound.place_document(root,unsupported)['voiceAvailable']
    with patch.object(sound.assets_index,'project_dir',return_value=root), patch.object(sound,'_make_pack'):
        (root/'scenes.json').write_text(json.dumps(base),encoding='utf-8')
        with sound.project_write(root):
            try:sound.place('fixture');raise AssertionError('Ignored another writer')
            except ValueError as e:assert 'writing' in str(e)
        (root/'release.json').write_text('{"delivery":{"state":"delivered"}}',encoding='utf-8')
        before=(root/'scenes.json').read_bytes()
        for fn in [sound.place,sound.strip,sound.make_pack]:
            try:fn('fixture');raise AssertionError('Changed frozen project')
            except ValueError as e:assert 'frozen' in str(e)
        assert before==(root/'scenes.json').read_bytes()
        (root/'release.json').write_text('{}',encoding='utf-8')
        sound.place('fixture')
        assert json.loads((root/'scenes.json').read_text(encoding='utf-8'))==document
    # Exercise the real generic write: automatic pass happens before native plan
    # and assignment hooks. Nothing runs afterward to alter their final snapshot.
    sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'builder'))
    from scenekit import Video
    video=object.__new__(Video)
    video.name='fixture';video.dir=root;video.scenes_path=root/'scenes.json'
    video.meta={'title':'fixture','audio':'audio/voice.wav','words':'words.json'}
    video.globes={};video.parallax=[];video.end=8
    video.build=lambda:copy.deepcopy(base['scenes'])
    calls=[]
    def native(directory, doc):
        assert doc['scenes'][0]['sfx']==document['scenes'][0]['sfx']
        calls.append('plan');doc['scenes'][0]['sfx']=[]
        return doc
    def assigned(directory, scenes):
        assert calls==['plan'] and scenes[0]['sfx']==[]
        calls.append('assignment');return scenes
    with patch('scenekit.sound._make_pack'), patch('scenekit.apply_scene_plan',side_effect=native), patch('scenekit.apply_assignments',side_effect=assigned):
        video.write(sfx=True)
    assert calls==['plan','assignment']
    assert json.loads(video.scenes_path.read_text(encoding='utf-8'))['scenes'][0]['sfx']==[]
    assert not list(root.glob('.*.tmp')) and not (root/'.studio-write.lock').exists()
    print('Editorial sound WAV levels, authored/silent preservation, repeatability, frozen/writer guards and real builder order pass.')
finally:
    assert root.parent==Path(tempfile.gettempdir()).resolve() and root.name.startswith('paige-editorial-sound-')
    shutil.rmtree(root)
