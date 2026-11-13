"""Finalize the single report and make a task-only commit, preserving unrelated staged work."""
import json,subprocess,os,re,hashlib
from pathlib import Path
P=Path(__file__).resolve().parents[1]; studio=P.parents[1]; repo=P.parents[2]
def git(*args,env=None,input=None):
    p=subprocess.run(['git',*args],cwd=repo,env=env,input=input,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    if p.returncode: raise RuntimeError(p.stderr.decode(errors='replace'))
    return p.stdout
assert git('branch','--show-current').strip()==b'paige'
progress='- [x] T1 chapter 1 done'
def tick(raw):
    if progress.encode() in raw: return raw
    return re.sub(rb'(## Task list\r?\n)',lambda m:m[0]+(b'\r\n' if b'\r' in m[0] else b'\n')+progress.encode()+m[0][-2:] if m[0].endswith(b'\r\n') else m[0]+b'\n'+progress.encode()+b'\n',raw,count=1)
handoff='paige_studio/HANDOFF_TASKS.md'
before_entries=git('ls-files','--stage').splitlines()
stage_handoff=git('show',':'+handoff)
working=(repo/handoff).read_bytes()
(repo/handoff).write_bytes(tick(working))

report=P/'T1_CHAPTER1_WORK_LOG.md'
s=report.read_text(encoding='utf8')
s=s.replace('final stills and seven PIL contact sheets','final stills and six PIL contact sheets')
s=s.replace('Final review status is recorded below after the regenerated sheets have been inspected.',
    'Final review: all six regenerated sheets were viewed. A last incomplete “or religion” document line was removed, shot 96 was refreshed, and sheet 05 was viewed again. No overlapping labels, text off-frame, or overlapping actors remained in the inspected stills. This is still-frame QA, not playback or an owner sign-off.')
marker='## Appended shot inventory'
s=s[:s.index(marker)]+marker+'\n\nTimes are compiled from word anchors. Full shot slots remain in `beats.json`.\n\n'
d=json.loads((P/'beats.json').read_text(encoding='utf8')); props=json.loads((studio/'out/obama_bailout/history_props.json').read_text()); t=0
s+='| Shot | Start (s) | Length (s) | Template | First spoken words | Gag |\n|---|---:|---:|---|---|---|\n'
for i,(row,shot) in enumerate(zip(d['shots'],props['shots'])):
    if i>=28 or row['template']=='chapter' or row['from']=='Iowa on the freezing':
        s+=f"| {i+1} | {t:.2f} | {shot['dur']:.2f} | {shot['template']} | {row['from']} | {'yes' if row.get('gag') else ''} |\n"
    t+=shot['dur']
s+='\n## Final still-command output\n\nThe full 95-still render ended with these lines (last 10 of the wrapper output):\n\n```text\n'
s+='still 572.54\nstill 578.0\nstill 581.0\n'+'\n'.join('out\\history_format\\obama_bailout\\ch1\\contact_'+str(i).zfill(2)+'.jpg' for i in range(1,7))+'\n95 stills; 6 sheets.\n```\n'
s+='\nA final caption-only refresh used `python projects/obama_bailout/scratch/t1_ch1_stills.py --only=96`; Node printed `still 456.94`, and PIL rewrote the six sheets. The final compile and additional audit both exited 0. `git diff --check` printed nothing.\n'
s+='\nFinal helper: `scratch/t1_ch1_finish.py` builds this inventory, ticks progress, and commits with a separate temporary index. `scratch/t1_ch1_stills_patch.log` records the one-frame refresh. Read-only shell inspection used `Get-Content`, `rg`, `Get-ChildItem`, `git status/diff/show/log/branch/check-ignore`, and Python JSON inspection.\n'
s+='\nProgress: [x] T1 chapter 1 done. Claude/owner review remains the independent acceptance step.\n'
report.write_text(s,encoding='utf8')

prefix='paige_studio/projects/obama_bailout/'
files=[prefix+'beats.json',prefix+'T1_CHAPTER1_WORK_LOG.md']
files += [str(p.relative_to(repo)).replace('\\','/') for p in sorted((P/'scratch').glob('t1_ch1*.py'))]
files += [prefix+'scratch/t1_ch1_audit.json',prefix+'scratch/t1_ch1_stills_manifest.json']
idx=P/'scratch/t1_ch1_commit.index'
env={**os.environ,'GIT_INDEX_FILE':str(idx)}
git('read-tree','HEAD',env=env)
git('add','--',*files,env=env)
head_progress=tick(git('show','HEAD:'+handoff))
blob=git('hash-object','-w','--stdin',input=head_progress).decode().strip()
git('update-index','--add','--cacheinfo',f'100644,{blob},{handoff}',env=env)
print(git('diff','--cached','--stat',env=env).decode(),flush=True)
print(git('commit','-m','Finish Obama bailout Chapter 1 beat sheet',env=env).decode(),flush=True)
git('add','--',*files)
stage_blob=git('hash-object','-w','--stdin',input=tick(stage_handoff)).decode().strip()
git('update-index','--cacheinfo',f'100644,{stage_blob},{handoff}')
after_entries=git('ls-files','--stage').splitlines()
exclude={p.encode() for p in files+[handoff]}
def other(entries): return [x for x in entries if x.split(b'\t')[-1] not in exclude]
assert other(before_entries)==other(after_entries),'Unrelated index entries changed'
print('Unrelated staged index entries preserved.')
print('COMMIT:',git('rev-parse','HEAD').decode().strip())
print(git('show','--stat','--oneline','HEAD').decode())
