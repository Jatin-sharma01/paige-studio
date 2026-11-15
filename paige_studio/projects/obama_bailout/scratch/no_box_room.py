# Owner 15 Nov 2026: no box room anywhere, voter looks deleted, people stand. One-off pass over beats.json.
import json,re
P='projects/obama_bailout/beats.json'
raw=open(P,encoding='utf-8').read()
d=json.loads(raw)
NAMED={'oval':{'kind':'oval_office','light':'day'},'darling_office':{'kind':'boardroom','light':'evening'},
 'hill_office':{'kind':'cabinet_room','light':'evening'},'gop_conference':{'kind':'hearing_room','light':'day'},
 'leaders_meeting':{'kind':'cabinet_room','light':'day'},'advisers_room':{'kind':'campaign_hq','light':'evening'},
 'nc_press':{'kind':'press_briefing_room','light':'day'}}
for k,v in NAMED.items():
    assert d['sets'][k]['kind']=='interior'; d['sets'][k]=v
d['sets'].update({'mccain_hq':{'kind':'campaign_hq','light':'day'},'town_hall_gym':{'kind':'school_gym','light':'evening'},
 'caucus_gym':{'kind':'school_gym','light':'evening'},'convention_hall':{'kind':'speech_hall','light':'evening'},
 'press_plane':{'kind':'press_briefing_room','light':'day'}})
INLINE={25:'caucus_gym',140:'convention_hall',147:'press_plane',130:'convention_hall',142:'town_hall_gym',160:'livingroom'}
def swap(o):
    if isinstance(o,list): return [swap(x) for x in o]
    if isinstance(o,dict):
        return {k:({'voter':'pack:voter_old','voter_f':'pack:voter_young'}.get(v,v) if k=='look' else swap(v)) for k,v in o.items()}
    return o
for i,s in enumerate(d['shots']):
    n=i+1; st=s.get('set')
    if isinstance(st,dict) and st.get('kind')=='interior':
        s['set']=INLINE.get(n,'town_hall_gym' if st.get('accent')=='gym' else 'mccain_hq')
    name=s.get('set'); kind=d['sets'].get(name,{}).get('kind') if isinstance(name,str) else None
    if kind in('oval_office','kitchen_table') or n in(232,234,235):
        for a in s.get('actors',[]): a.pop('sit',None)
d['shots']=swap(d['shots'])
assert '"interior"' not in json.dumps(d) and '"voter"' not in json.dumps(d)
json.dump(d,open(P,'w',encoding='utf-8'),ensure_ascii=False,indent=1 if raw.startswith('{\n ') else None)
