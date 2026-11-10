import copy
from director import direct, LOUD, LOUD_GAP
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'sound'))
from sound import place_scenes, MIN_GAP

def shot(i, **extra):
    return {'id':f's{i}', 'start':i*5, 'end':i*5+5, 'layout':'full', 'layers':[{'layer':'image','file':'assets/images/subject.png'}], **extra}

scenes=[shot(i) for i in range(45)]
scenes[10]['transition']='whip'
out,_=direct(copy.deepcopy(scenes))
assert out[10]['transition']=='whip', 'Authored transition was changed'
for i,s in enumerate(out):
    if i>10 and i<10+LOUD_GAP:assert s.get('transition') not in LOUD, 'Manual transition did not consume auto budget'
assert direct(copy.deepcopy(out))[0]==out, 'Director is not repeatable'
keys=[{'at':2,'pose':'point','hold':{'front':'paper'}}]
host={'id':'h','start':0,'end':8,'layout':'host','host':{'keys':keys},'screen':[{'layer':'bubble','popAt':2,'steps':[]}]}
result,_=direct([copy.deepcopy(host)])
assert result[0]['host']['keys']==keys, 'Automatic reaction overwrote authored contact'
late={**host,'host':{},'end':3}
assert not direct([copy.deepcopy(late)])[0][0].get('host',{}).get('keys'), 'Reaction extends past the shot'
typed={'id':'text','start':5,'end':10,'layout':'kinetic','text':'A different subject'}
assert not direct([shot(0),copy.deepcopy(typed)])[0][1].get('background'), 'Unrelated previous photograph was assigned to text'
muted=[shot(0,transition='whip',sfx=[])]
assert place_scenes(muted)==0 and muted[0]['sfx']==[], 'Explicit silence ignored'
manual={'file':'assets/sfx/pop.wav','at':0,'volume':.1}
near=[{'id':'auto','start':0,'end':10,'layout':'full','layers':[{'layer':'stairs','times':[9.8]}]},
      {'id':'manual','start':10,'end':15,'layout':'full','layers':[],'sfx':[manual]}]
place_scenes(near)
assert not near[0].get('sfx'), 'Auto cue collided with upcoming manual cue'
assert near[1]['sfx']==[manual]
busy=[shot(0,layers=[{'layer':'stairs','times':[-1,0,0,1,2,3,4,8]}])]
place_scenes(busy)
cues=busy[0]['sfx'];assert len(cues)<=3
assert all(0<=x['at']<5 for x in cues)
assert all(b['at']-a['at']>=2 for a,b in zip(cues,cues[1:])), 'Same sound rattles repeatedly'
again=copy.deepcopy(busy);assert place_scenes(again)==0 and again==busy
# A rejected transition candidate must not prevent an eligible later one.
budget=[{'id':'first','start':0,'end':.1,'layout':'full','transition':'whip','layers':[]},
        {'id':'manual','start':.1,'end':5,'layout':'full','layers':[],'sfx':[{'file':'assets/sfx/tick.wav','at':0,'volume':.1}]},
        {'id':'later','start':5,'end':10,'layout':'full','transition':'whip','layers':[]}]
place_scenes(budget)
assert not budget[0].get('sfx') and budget[2].get('sfx'), 'Rejected first auto cue consumed transition budget'
print('Editing policy: authored keys/transitions/silence, bounded reactions, no photo carry, cross-boundary SFX spacing and repeat limits pass.')
