"""Finalize the Chapter 2 report and commit only this task, preserving the real index."""
import json,subprocess,os
from pathlib import Path
P=Path(__file__).resolve().parents[1]; studio=P.parents[1]; repo=P.parents[2]
def git(*args,env=None,input=None):
    proc=subprocess.run(['git',*args],cwd=repo,env=env,input=input,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    if proc.returncode: raise RuntimeError(proc.stderr.decode(errors='replace'))
    return proc.stdout
assert git('branch','--show-current').strip()==b'paige'
def tick(raw):
    progress=b'- [x] T1 chapter 2 done'
    if progress in raw:return raw
    nl=b'\r\n' if b'\r\n' in raw else b'\n'
    anchor=b'- [x] T1 chapter 1 done'+nl
    assert anchor in raw
    return raw.replace(anchor,anchor+progress+nl,1)
handoff='paige_studio/HANDOFF_TASKS.md'
old_entries=git('ls-files','--stage').splitlines(); old_stage=git('show',':'+handoff)
(repo/handoff).write_bytes(tick((repo/handoff).read_bytes()))
report=P/'T1_CHAPTER2_WORK_LOG.md'; s=report.read_text(encoding='utf8');marker='## Final command output tails'
s=s[:s.index(marker)]+marker+'\n\n'
for log,cmd in [('t1_ch2_beats.log','npm run beats -- obama_bailout'),('t1_ch2_sfx.log','python agents/sound/history_sfx.py obama_bailout'),('t1_ch2_mix.log','python agents/sound/history_mix.py obama_bailout'),('t1_ch2_stills.log','python projects/obama_bailout/scratch/t1_ch2_stills.py')]:
    s+='`'+cmd+'` — last 10 available lines:\n\n```text\n'+'\n'.join((P/'scratch'/log).read_text(encoding='utf8').splitlines()[-10:])+'\n```\n\n'
s+='`python projects/obama_bailout/scratch/t1_ch2_check.py` produced this final result:\n\n```json\n'+(P/'scratch/t1_ch2_audit.json').read_text()+'\n```\n\n'
s+='Final viewer output:\n\n```text\nVITE v6.3.5 ready\nLocal: http://127.0.0.1:4332/\n```\n\n'
s+='Final contact sheets: `out/history_format/obama_bailout/ch2/contact_01.jpg` through `contact_06.jpg`. All six inspected after corrections. Removed only the task-generated stale still `t_638.28.png` from the earlier pass.\n\n'
s+='## Shot inventory\n\nTimes are compiler results, not typed beat timings. Every slot and anchor is in `beats.json`.\n\n| Shot | Start (s) | Length (s) | Template | First spoken words | Gag |\n|---|---:|---:|---|---|---|\n'
d=json.loads((P/'beats.json').read_text(encoding='utf8')); props=json.loads((studio/'out/obama_bailout/history_props.json').read_text());t=0
for i,(row,shot) in enumerate(zip(d['shots'],props['shots'])):
    if i>=121:s+=f"| {i+1} | {t:.2f} | {shot['dur']:.2f} | {shot['template']} | {row['from']} | {'yes' if row.get('gag') else ''} |\n"
    t+=shot['dur']
s+='\nProgress: [x] T1 chapter 2 done, with the missing Alaska/North Vietnam terrain limitation recorded for review. Independent owner/Claude acceptance is still required. The final reply supplies the local commit hash; embedding a commit’s own hash in its tracked report would change that hash.\n'
report.write_text(s,encoding='utf8')
prefix='paige_studio/projects/obama_bailout/'
files=[prefix+'beats.json',prefix+'T1_CHAPTER2_WORK_LOG.md',prefix+'view_history.cmd']
files += [str(x.relative_to(repo)).replace('\\','/') for x in sorted((P/'scratch').glob('t1_ch2*.py'))]
files += [prefix+'scratch/'+f for f in ('t1_ch2_baseline.json','t1_ch2_audit.json','t1_ch2_stills_manifest.json','history_preview.tsx','history_preview.vite.ts')]
files += [str(x.relative_to(repo)).replace('\\','/') for x in sorted((P/'scratch/history_viewer').iterdir()) if x.is_file()]
env={**os.environ,'GIT_INDEX_FILE':str(P/'scratch/t1_ch2_commit.index')}
git('read-tree','HEAD',env=env);git('add','--',*files,env=env)
blob=git('hash-object','-w','--stdin',input=tick(git('show','HEAD:'+handoff))).decode().strip()
git('update-index','--add','--cacheinfo',f'100644,{blob},{handoff}',env=env)
print(git('diff','--cached','--stat',env=env).decode(),flush=True)
print(git('commit','-m','Finish Chapter 2 and add a live history preview',env=env).decode(),flush=True)
git('add','--',*files)
stage_blob=git('hash-object','-w','--stdin',input=tick(old_stage)).decode().strip()
git('update-index','--cacheinfo',f'100644,{stage_blob},{handoff}')
excluded={x.encode() for x in files+[handoff]}
other=lambda entries:[x for x in entries if x.split(b'\t')[-1] not in excluded]
assert other(old_entries)==other(git('ls-files','--stage').splitlines()),'Unrelated staged entries changed'
print('Unrelated staged index entries preserved.')
print('COMMIT:',git('rev-parse','HEAD').decode().strip())
