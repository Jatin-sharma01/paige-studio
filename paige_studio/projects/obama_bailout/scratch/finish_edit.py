import copy
import hashlib
import json
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
STUDIO = HERE.parents[1]
sys.path.insert(0, str(STUDIO/'agents/builder'))
from editorial_review import apply_editorial_review

BASELINE = STUDIO/'out/obama_bailout/final_edit'
WORDS = 'audio/voice.final.words.json'
BLS = 'BLS · February 6, 2009 · Table B · Seasonally adjusted'
WHITE_HOUSE = 'White House remarks and press briefing · Nov. 10, 2016'
HEADINGS = {
    's025':'Caucus night', 's026':'Iowa caucus results', 's042':'Pennsylvania polling',
    's062':'The Philadelphia debate', 's100':'Palin–Biden debate audience',
    's145':'Votes against the first rescue bill', 's211':'Republican seats in Congress',
    's248':'The House votes on the recovery bill', 's279':'Who noticed the tax cut?',
}

def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))

def write(path, data):
    temp = path.with_suffix(path.suffix+'.finish-tmp')
    temp.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    temp.replace(path)

def apply_final_host(document):
    """Migrate the narrated presenter shots. Keep board and cue geometry."""
    document['hostArt']='original'
    for scene in document['scenes']:
        if scene['layout'] != 'host' and not (scene['layout'] in ('full','kinetic') and scene.get('host')):
            continue
        host=scene.setdefault('host',{})
        if host.get('hold') or host.get('look') not in (None,'paige'):
            raise ValueError(f"Author the original performer action in {scene['id']} before migrating it.")
        legacy=host.pop('keys',[])
        for key in legacy:
            if set(key)-{'at','pose','brows'} or key.get('pose') not in {
                'stand','explain','open','point','gesture','weigh','count','present','wave','think'
            }:
                raise ValueError(f"Review the legacy performance cue in {scene['id']}: {key}")
        if not legacy:
            continue
        # Preserve the action's intent. The clothed rig uses an open-hand
        # explanation for all former pointing, counting and presenting cues.
        poses={key['pose'] for key in legacy}
        host['pose']='think' if 'weigh' in poses else 'wave' if 'wave' in poses else (
            'stand' if poses <= {'open','stand'} else 'explain')
    return document


def main():
    for rel,name in [('scenes.json','baseline.scenes.json'),('review/studio_edits.json','baseline.edits.json'),
                     ('plan_scenes.py','baseline.plan_scenes.py'),('script.md','baseline.script.md')]:
        target = BASELINE/name
        if not target.exists():
            shutil.copy2(HERE/rel,target)
    document = read(BASELINE/'baseline.scenes.json')
    baseline = {s['id']:s for s in document['scenes']}
    spec = read(BASELINE/'baseline.edits.json')
    # The baseline was already through editorial setup once. Restore item indexes
    # before the checked editorial pass reapplies those setup cards.
    for setup in spec.get('setups', []):
        scene = baseline[setup['scene']]
        layers = scene.get('screen',scene.get('layers',[]))
        layers[:] = [l for l in layers if not (l.get('layer')=='card' and l.get('text')==setup['text'])]
        if setup['scene']=='s124':
            setup['at']=.22
    document.update(audio='audio/voice.final.wav',words=WORDS)
    words = read(HERE/WORDS)
    spec['wordsSha256'] = hashlib.sha256((HERE/WORDS).read_bytes()).hexdigest()
    for key in ['numeric_timing','animation_audit']:
        src=HERE/'review'/(key+('.json' if key=='numeric_timing' else '.md'))
        target=BASELINE/src.name
        if src.exists() and not target.exists():
            shutil.copy2(src,target)

    def slot(sid, note, **options):
        origin = baseline[sid]
        return dict(id=sid,start=origin['start'],end=origin['end'],note=note,transition='cut',**options)

    def label(text,x,y,size=56):
        return dict(text=text,x=x,y=y,size=size,box=True,at=.23)

    def actor(x,scale,cast,pose='stand',facing=1,y=1006):
        return dict(look='plain',x=x,y=y,scale=scale,facing=facing,pose=pose,idle=False),cast

    def stage(sid, setting, note, actors, texts=(), **extra):
        return slot(sid,note,layout='stage',template='stage-two-characters',
                    characters=[a for a,_ in actors], originalStage=dict(setting=setting,cast=[i for _,i in actors]),
                    texts=list(texts),**extra)

    def full(sid,template,note,layer,**extra):
        return slot(sid,note,layout='full',template=template,layers=[layer],**extra)

    def crowd(sid,texts=(),close=False):
        actors=[]
        for index,x in enumerate([100,300,520,725,944,1160,1370,1585,1780]):
            y=996+(index%3)*24
            scale=(.88+(index%4)*.18)*(1.24 if close else 1)
            actors.append(actor(x,scale,index%6,'cheer' if index%3==0 else 'present',1 if index<5 else -1,y))
        return stage(sid,'election-night','Original illustrated Chicago crowd with independently phased gestures',actors,texts)

    def add(ids, scenes):
        spec['blocks'].append(dict(baseIds=ids,span=[baseline[ids[0]]['start'],baseline[ids[-1]]['end']],scenes=scenes))

    first = [copy.deepcopy(baseline[f's{i:03d}']) for i in range(1,21)]
    def replace(scene):
        first[int(scene['id'][1:])-1]=scene

    replace(stage('s001','west-wing','Original West Wing arrival, illustrated profile and planted walk cycle',
                  [actor(705,1.86,2)], [label('November 10, 2016',420,270,55)]))
    first[1]['transition']='cut'
    first[1]['caption']='The meeting · White House photograph'
    pair=[actor(610,1.76,2),actor(1310,1.76,1,'present',-1)]
    replace(stage('s003','meeting-room','Gold chairs and symbolic two-person meeting',
                  pair,[label('Donald Trump',607,300,46),label('Barack Obama',1315,300,46)]))
    replace(stage('s004','meeting-room','Trump profile in the same illustrated meeting room',
                  [actor(855,1.89,2)]))
    replace(stage('s005','meeting-room','Obama profile, hands at rest, in the matching illustrated room',
                  [actor(1030,1.84,1,'stand',-1)]))
    first[4]['end']=20.0
    replace(full('s006','full-stats-row','Expectations versus the actual meeting length, based on official remarks and briefing',
        dict(layer='stats',title='The transition meeting',items=[
            dict(value='10–15 min',label='Trump expected'),
            dict(value='≈90 min',label='They talked')],
            source=WHITE_HOUSE,at=0,times=[1.46,2.88])))
    first[5]['start']=20.0
    replace(stage('s007','west-wing','Illustrative hallway handover. No reconstruction of aides or their reactions.',
                  [actor(939,1.47,1,'stand',-1)],[label('The handover',560,268)]))
    replace(crowd('s009',[label('GRANT PARK',550,224),label('Chicago · November 4, 2008',550,306,49)]))
    replace(crowd('s010',close=True))
    replace(crowd('s012',[label('The victory speech',947,280)],True))
    quote_at=next(w['start'] for w in words if 55.2 < w['start'] < 58.5 and w['word'].strip('“"').lower()=='change')
    replace(full('s013','full-quote-card','Documented line from Obama’s Grant Park victory address',
        dict(layer='quote',text='Change has come to America.',by='Barack Obama',year='Grant Park · 2008',
             at=round(max(0,quote_at-baseline['s013']['start']),3))))
    replace(full('s014','full-title-drop','The unity appeal in the Grant Park speech',
                 dict(layer='title',text='One nation',sub='Obama’s election-night appeal',icons=0)))
    replace(full('s015','full-calendar-flip','Match the eight-year narrative jump with a calendar flip',
        dict(layer='calendar',from_=2008,to=2016,title='Eight years later',sub='The transition to Trump',dur=3.7)))
    first[14]['layers'][0]['from']=first[14]['layers'][0].pop('from_')
    replace(full('s016','full-myth-fact','Label the birther claim as false and identify the documented birthplace',
        dict(layer='myth',claim='Obama was born outside the United States',by='Claim promoted by Donald Trump',
             fact='Born in Honolulu, Hawaii',verdict='FALSE',factAt=2.5,source='Hawaii Department of Health · birth record')))
    replace(crowd('s017',[]))
    replace(stage('s018','meeting-room','Return to the gold chair to complete the cold-open question',
                  [actor(978,1.90,2)],[]))
    replace(full('s020','full-title-drop','Re-establish time and place after the chapter transition',
        dict(layer='title',text='Iowa Caucuses',sub='January 3, 2008',icons=0)))
    add([s['id'] for s in first],first)

    payroll=baseline['s161']
    starts=[next(w['start'] for w in words if 1392.2<w['start']<1402.08 and w['word'].rstrip('.,').lower()==m)
            for m in ['october','november','december']]
    # Put December's mark on screen long enough to read without extending the narration.
    layer=dict(layer='trend',title='U.S. jobs lost · late 2008',source=BLS,at=0,
        min=0,max=700,unit='k',points=[dict(value=value,label=month,text=text) for value,month,text in [
            (380,'Oct.','380,000'),(597,'Nov.','597,000'),(577,'Dec.','577,000')]],
        times=[round(t-payroll['start']-.56,3) for t in starts])
    add(['s161'],[full('s161','full-trend-line','Monthly payroll losses from the February 2009 benchmark table',layer)])
    for sid,title in HEADINGS.items():
        scene=copy.deepcopy(baseline[sid])
        stats=next(l for l in scene.get('screen',scene.get('layers',[])) if l['layer']=='stats')
        stats['title']=title
        add([sid],[scene])

    for sid in ('s032','s084'):
        scene=copy.deepcopy(baseline[sid])
        first=scene['screen'][0]['at']
        scene['screen'].insert(0,dict(layer='card',text='Campaign fundraising',at=.22))
        add([sid],[scene])

    # Carry the preceding picture through the final syllable or sentence.
    # These sub-second standalone typography cuts did not hold long enough to read.
    for lead,flash in [('s021','s022'),('s035','s036'),('s058','s059'),
                       ('s170','s171'),('s215','s216'),('s300','s301')]:
        shot=copy.deepcopy(baseline[lead])
        shot['end']=baseline[flash]['end']
        shot['note']+=' · Holds through the narration tail.'
        add([lead,flash],[shot])

    old_script=(BASELINE/'baseline.script.md').read_text(encoding='utf-8-sig')
    edits={
        'Outside along the Rose Garden colonnade, White House aides watched through the glass with exhausted faces [S1].':
            'The White House was preparing to hand over power. The two men represented very different visions for the country [S1].',
        'two hundred and forty thousand people packed the lawn behind bulletproof glass [S2].':
            'thousands packed the park and the streets around it [S2].',
        'began with two hundred and forty thousand people cheering for national unity':
            'began with crowds cheering for national unity',
        'pace: nearly half a million jobs vanished in October, followed by over seven hundred thousand in November and another six hundred and eighty thousand in December [S14].':
            'pace. Hundreds of thousands of jobs disappeared in October. The losses accelerated in November and stayed high in December [S14a].'
    }
    for before,after in edits.items():
        assert old_script.count(before)==1
        old_script=old_script.replace(before,after)
    (HERE/'script.final.md').write_text(old_script+'\n\n[S14a] BLS, Employment Situation, February 6, 2009, Table B. https://www.bls.gov/news.release/archives/empsit_02062009.htm\n',encoding='utf-8')
    # Prepare a complete candidate and validate it against the exact words
    # before replacing the two project files.
    candidate=BASELINE/'candidate'
    (candidate/'review').mkdir(parents=True,exist_ok=True)
    (candidate/'audio').mkdir(exist_ok=True)
    shutil.copy2(HERE/WORDS,candidate/WORDS)
    write(candidate/'review/studio_edits.json',spec)
    result,numeric=apply_editorial_review(candidate,document)
    from review_polish import apply_review_polish
    result=apply_review_polish(apply_final_host(result), HERE)
    write(HERE/'review/studio_edits.json',spec)
    write(HERE/'review/numeric_timing.json',numeric)
    write(HERE/'scenes.json',result)
    print(f'{len(result["scenes"])} scenes, {len(spec["blocks"])} version-bound editorial blocks')

if __name__=='__main__':
    main()
