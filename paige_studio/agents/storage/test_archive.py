import copy
import json
from pathlib import Path
import shutil
import tempfile
import zipfile
from archive import plan,create,verify,restore

root=Path(tempfile.mkdtemp(prefix='paige-project-archive-')).resolve()
try:
    p=root/'projects/fixture'
    (p/'assets/images').mkdir(parents=True)
    (p/'audio').mkdir()
    (p/'scratch').mkdir()
    (p/'scenes.json').write_text('{"title":"Archive fixture","scenes":[]}',encoding='utf-8')
    (p/'release.json').write_text('{"delivery":{"state":"active"}}',encoding='utf-8')
    (p/'audio/voice.wav').write_bytes(b'preserve original voice bytes')
    (p/'assets/images/source.png').write_bytes(b'preserve source asset bytes')
    (p/'scratch/rebuild.py').write_text('# keep helpers too',encoding='utf-8')
    (p/'script.md').write_text('Words and punctuation: café — original.',encoding='utf-8')
    reviewed=plan(root,'fixture')
    assert not (p/'.studio-write.lock').exists() and not (root/'archives').exists(),'Plan wrote project data'
    path=create(root,'fixture',reviewed)
    assert verify(path)==reviewed and plan(root,'fixture')==reviewed,'Archive changed its source'
    restored=restore(root,path,'restored')
    assert plan(root,'restored')['files']==reviewed['files']
    for item in reviewed['files']:assert (p/item['path']).read_bytes()==(restored/item['path']).read_bytes()
    def refused(fn,fragment):
        try:fn();raise AssertionError('Expected refusal')
        except ValueError as e:assert fragment in str(e),str(e)
    refused(lambda:restore(root,path,'fixture'),'never overwrite')
    changed=copy.deepcopy(reviewed);changed['bytes']+=1
    refused(lambda:create(root,'fixture',changed),'changed')
    (p/'script.md').write_text('New author edit',encoding='utf-8')
    refused(lambda:create(root,'fixture',reviewed),'changed')
    assert (p/'script.md').read_text(encoding='utf-8')=='New author edit'
    (p/'release.json').write_text('{"delivery":{"state":"delivered"}}',encoding='utf-8')
    refused(lambda:create(root,'fixture',plan(root,'fixture')),'frozen')
    bad=root/'bad.zip'
    with zipfile.ZipFile(path) as original,zipfile.ZipFile(bad,'w') as z:
        for n in original.namelist():z.writestr(n,original.read(n))
        z.writestr('project/../outside.txt','unsafe')
    refused(lambda:verify(bad),'unexpected')
    refused(lambda:restore(root,bad,'bad_restore'),'unexpected')
    assert not (root/'projects/bad_restore').exists(),'Unverified archive created a restore folder'
    corrupt=root/'corrupt.zip'
    with zipfile.ZipFile(path) as original,zipfile.ZipFile(corrupt,'w') as z:
        for n in original.namelist():z.writestr(n,b'tampered' if n=='project/script.md' else original.read(n))
    refused(lambda:verify(corrupt),'mismatch')
    refused(lambda:plan(root,'../outside'),'plain project')
    refused(lambda:plan(root,'motion_lab'),'Shared motion')
    print('Archive plan/create/hash verification/full-source preservation/restore, stale/frozen and unsafe ZIP/overwrite guards pass. No real projects archived.')
finally:
    assert root.parent==Path(tempfile.gettempdir()).resolve() and root.name.startswith('paige-project-archive-')
    shutil.rmtree(root)
