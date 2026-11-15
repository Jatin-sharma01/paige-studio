"""Assemble the local Wright chapter proof from its independently sourced shot list."""
import json
import sys
from pathlib import Path
from PIL import Image
from faster_whisper.audio import decode_audio

sys.path.insert(0,'agents/align')
from align import levels

project = Path('projects/history_wright_chapter')
base = json.loads(Path('engine/previews/history_wright_example.json').read_text(encoding='utf-8'))
lines = (project/'scratch/narration.txt').read_text(encoding='utf-8').splitlines()
media = 'assets/documents/'
first = 'https://www.loc.gov/resource/cph.3a53266/'
loc = 'https://www.loc.gov/exhibits/dreamofflight/dream-achieve.html'
nps = 'https://www.nps.gov/places/3-four-powered-flights.htm'
history = 'https://www.nps.gov/articles/wright-brothers-national-memorial-site-of-the-first-controlled-powered-flight-teaching-with-historic-places.htm'
archive = 'https://www.loc.gov/collections/wilbur-and-orville-wright-papers/articles-and-essays/collection-highlights/first-flight/'
fourth = 'https://www.loc.gov/item/2001696559/'
telegram = 'https://www.loc.gov/resource/mcc.061/'
message = 'https://www.loc.gov/item/myloc24'
instrument = 'https://tile.loc.gov/storage-services/service/mss/mss46706/mss46706-03145/mss46706-03145.pdf'
nasa = 'https://nasa-gibs.github.io/gibs-api-docs/gis-usage/'
credit = 'Library of Congress'
blocks = []

def save(path, value):
    (project/path).write_text(json.dumps(value,indent=2)+'\n',encoding='utf-8')

def add(key, start, note, sources, visual, purpose, evidence='illustration', cues=None):
    blocks.append(dict(id=key,start=start,note=note,sources=sources,visual=visual,cues=cues or {},
                       intent=dict(purpose=purpose,evidence=evidence,sourceVerified=True)))

def camera(zoom=1, x=960, y=540, cue=None, dur=0):
    value=dict(zoom=zoom,focus=[x,y],dur=dur)
    if cue:
        value['cue']=cue
    return value

def prop(kind,x,y,scale=1,*,moves=None):
    value=dict(kind=kind,x=x,y=y,scale=scale)
    if moves:
        value['moves']=moves
    return value

def move(cue,dur,x,y):
    return dict(cue=cue,dur=dur,x=x,y=y)

def stage(key,start,note,sources,props,shots,cues=None, *,set_name='dunes',actors=(710,1260),gestures=()):
    characters=[dict(look='paige',x=x,scale=1.05,facing=1 if i==0 else -1,pose='stand') for i,x in enumerate(actors)]
    visual=dict(kind='action',stage=dict(ground=870 if set_name=='workshop' else 790,
        originalStage=dict(setting=set_name,cast=[1,3][:len(actors)]),characters=characters),props=props,shots=shots)
    if gestures:
        visual['performances']=[dict(actor=i,cue=cue,pose=pose) for i,cue,pose in gestures]
    add(key,start,note,sources,visual,'show-human-action',cues=cues)

def photo(key,start,note,sources,name,caption, *,show_host=None,author=credit):
    path=media+name+'.jpg'
    if name=='rail-and-wing' and not (project/path).exists():
        with Image.open(project/(media+'first-flight.jpg')) as source_image:
            source_image.crop((130,235,940,625)).save(project/path,quality=94)
    with Image.open(project/path) as image:
        size=list(image.size)
    add(key,start,note,sources,dict(kind='evidence',file=path,size=size,credit=author,caption=caption),
        'show-human-action','event',{'host':show_host} if show_host else None)

def document(key,start,note,caption):
    add(key,start,note,[telegram,message],dict(kind='document',document=dict(layer='document',file=media+'telegram_full.jpg'),
        credit=credit,caption=caption),'prove-document','document')

def explain(key,start,note,sources,title,nodes,links, *,host=None):
    diagram=dict(title=title,nodes=[dict(label=n) for n in nodes],
                 links=[dict(from_=i,to=i+1,label=label) for i,label in enumerate(links)])
    for link in diagram['links']:
        link['from']=link.pop('from_')
    add(key,start,note,sources,dict(kind='explain',diagram=diagram),'explain-mechanism',cues={'host':host} if host else None)

def compare(key,start,note,sources,title,items,first_cue,second_cue):
    add(key,start,note,sources,dict(kind='comparison',title=title,items=[dict(value=v,label=l) for v,l in items]),
        'compare-quantity','data',dict(first=first_cue,second=second_cue))

stage('tripod',None,'Open on a preset camera and two symbolic workers.',[archive],
      [prop('plateCamera',1000,792,1.32)],[camera(1.48,1000,650),camera(2.02,1000,632,'ready',.65)],
      {'ready':'set it up'},gestures=[(0,'ready','present')])
stage('leave-the-camera','orville wright is going','Show the camera left in place while roles change.',[archive],
      [prop('plateCamera',1000,792,1.32)],[camera(2.02,1000,632),camera(1.4,1000,642,'run',.7)],
      {'run':'will run alongside'},gestures=[(1,'run','point')])
stage('shutter','the man waiting at the tripod','Give the shutter its own framing and a timed reaction.',[archive],
      [prop('plateCamera',1000,792,1.32)],[camera(1.4,1000,642),camera(2.3,1040,628,'shutter',.42)],
      {'shutter':'release the shutter'},gestures=[(0,'shutter','point')])
m=base['blocks'][0]['visual']
m['map']['view']={'from':dict(center=[-78,35.8],width=15),'to':dict(center=[-75.7,36.05],width=5)}
m['title']['text']='NORTH CAROLINA'
add('outer-banks','the place is kill devil hills','Locate Kill Devil Hills on modern terrain.',[nps,nasa],m,'spatial-change','geography',
    {'push':'the place is kill devil hills','pin':'the north carolina coast'})
photo('whole-photo','look at the rail in the photograph','Establish the entire contemporary photograph before cropping.',[first],
      'first-flight','the first flight',show_host='the setup begins')
stage('soft-sand','a wheel has to carry','Show the wooden rail giving a separate dolly a firm surface.',[nps],
      [prop('launchRail',960,790,1.65),prop('launchDolly',1260,749,1.24)],
      [camera(1.5,1130,680),camera(2.0,1120,680,'truck',.55)],{'truck':'a small truck'},actors=(1550,),gestures=[(0,'truck','point')])
stage('rail-length','the rail was 60 feet','Show the rail, dolly and skids in one shared side view.',[nps],
      [prop('launchRail',960,790,1.65),prop('launchDolly',1325,749),prop('earlyFlyer',1325,734,1.08)],
      [camera(1,960,540),camera(1.55,1240,677,'skids',.65)],{'skids':'skids rested'},actors=(1610,))
stage('roll','when they let the machine go','Let the truck and aircraft roll together.',[nps],
      [prop('launchRail',960,790,1.65),prop('launchDolly',1325,749,moves=[move('roll',1.55,830,749)]),
       prop('earlyFlyer',1325,734,1.08,moves=[move('roll',1.55,830,734)])],
      [camera(1.23,1110,642),camera(1.37,1000,648,'roll',1.1)],{'roll':'the engine drove'},actors=(1610,),gestures=[(0,'roll','point')])
stage('lift','then the flyer lifted away','Hold the truck on the rail as the aircraft moves up and away.',[nps],
      [prop('launchRail',960,790,1.65),prop('launchDolly',830,749),
       prop('earlyFlyer',830,734,1.08,moves=[move('lift',1.6,515,575)])],
      [camera(1.37,1000,648),camera(2.02,540,515,'stay',.6)],
      {'lift':'then the flyer lifted','stay':'stay behind'},actors=(1610,))
explain('slope','go back three days','Diagram the earlier attempt as a simple sequence.',[history],
        'the earlier attempt',['down a slope','the aircraft pitches up'],['the launch'])
explain('stall','the machine pitched up','Show the sequence of events in the earlier landing.',[history],
        'the earlier attempt',['pitch up','stall','ground impact'],['the climb stops','the machine hits the sand'])
stage('level-ground','on december 17th','Return to the same illustrated set to establish the level track.',[history,nps],
      [prop('launchRail',960,790,1.65),prop('launchDolly',1325,749),prop('earlyFlyer',1325,734,1.08)],
      [camera(1,960,540),camera(1.55,1175,674,'ground',.6)],{'ground':'flat ground'},actors=(1610,),gestures=[(0,'ground','point')])
photo('pilot-detail','in the photograph orville','Inspect the pilot on the lower wing in a labeled source crop.',[first],
      'first-flight-detail','Orville on the lower wing')
stage('camera-witness','the photographer had a job','Return to the preset camera for the moment the shutter is released.',[archive],
      [prop('plateCamera',1000,792,1.32)],[camera(2.02,1000,632),camera(2.35,1000,635,'shutter',.45)],
      {'shutter':'tripped the shutter'},gestures=[(1,'shutter','point')])
photo('photo-result','the photograph shows the moment','Return to the whole frame for the payoff of the camera setup.',[first],
      'first-flight','the moment of lift-off')
compare('first-two','it lasted 12 seconds','Compare the ground distances of the first and second flights.',[nps,history],
        'distance over the ground',[('120 ft','first flight'),('175 ft','next turn')],'12 seconds','175 feet')
photo('third-flight','then orville flew 200 feet','Use the distinct photo of the third flight.',[loc,nps],
      'third-flight','the third flight')
compare('fourth-measure','wilbur took the fourth turn','Show distance and time as separate measurements.',[nps,fourth],
        'fourth flight',[('852 ft','distance'),('59 s','time in the air')],'852 feet','59 seconds')
photo('fourth-flight','look at the photograph taken','Show the recorded view back from the starting point.',[fourth],
      'fourth-flight','after the last landing')
explain('wind','that is the distance','Keep the moving air and ground distance distinct.',[nps,history],
        'air and ground',['headwind','moving wings','ground distance'],['air moves toward the wings','measured across the sand'],host='headwind')
explain('damage','after the last flight','Separate successful flight from the later ground accident.',[history,loc],
        'after the fourth flight',['on the ground','wind gust','aircraft damaged'],['a gust catches the flyer','no further flight'])
map_visual=dict(kind='locator',map=dict(layer='map',terrain=m['map']['terrain'],credit='NASA GIBS | Modern terrain',
    view={'from':dict(center=[-77,36],width=15),'to':dict(center=[-79,37.4],width=18)},
    pins=[dict(place=[-75.70,36.07],label='Kitty Hawk'),dict(place=[-84.19,39.76],label='Dayton')],
    routes=[dict(from_=[-75.70,36.07],to=[-84.19,39.76],dashed=True,dur=.55)]),
    overlayCues=dict(pins=['coast','ohio'],routes=['send']))
route=map_visual['map']['routes'][0];route['from']=route.pop('from_')
add('telegram-map','the brothers still had news','Show the origin and destination of the message. The dashed line connects the places schematically.',
    [telegram,nasa],map_visual,'spatial-change','geography',{'coast':'walked to kitty hawk','ohio':'in dayton ohio','send':'sent a telegram'})
document('telegram','the telegram reported four flights','Present the whole telegram as the source for what was transmitted.','the telegram sent home')
compare('different-times','it said 57 seconds','Distinguish the transmitted duration from the recorded flight time.',[message,nps],
        'the longest flight',[('57 s','telegram'),('59 s','flight record')],'57 seconds','recorded time was 59')
stage('watch','the brothers had another way','Introduce a separate watch in an explicitly symbolic workshop.',[instrument],
      [prop('table',970,870,1.1),prop('pocketWatch',970,718,1.14)],
      [camera(1.35,980,638),camera(2.0,975,652,'watch',.45)],{'watch':'a separate stopwatch'},set_name='workshop',gestures=[(1,'watch','point')])
stage('reset','the clock on the flyer','Show a generic timing device separately from the aircraft.',[instrument],
      [prop('table',970,870,1.1),prop('pocketWatch',970,718,1.14)],
      [camera(2.0,975,652),camera(2.5,960,651,'reset',.55)],{'reset':'back to zero'},set_name='workshop')
explain('second-watch','the independent watch mattered','Explain why two timing sources served the test.',[instrument],
        'two watches',['watch on the aircraft','watch on the ground'],['the separate reading survives the landing'])
stage('watch-and-camera','now put the watch next','Use one set and two props for the closing comparison.',[instrument,archive],
      [prop('table',795,870,1.12),prop('pocketWatch',795,716,1.27),prop('plateCamera',1190,870,1.2)],
      [camera(1.55,985,642),camera(1.89,980,658,'camera',.62)],{'camera':'next to the camera'},set_name='workshop',
      gestures=[(0,'camera','present')])
photo('rail-and-wing','one allowed a witness','Show the photograph detail that follows the watch and camera comparison.',[first],
      'rail-and-wing','the starting rail and wing')
add('closing','the photograph catches an instant','End with a side-by-side photograph and telegram to resolve the evidence story.',[first,telegram],
    dict(kind='book',turns=[],spreads=[[
        dict(file=media+'first-flight.jpg',label='The first-flight photograph',credit=credit),
        dict(file=media+'telegram_full.jpg',label='The telegram sent home',credit=credit)
    ]]),'explain-mechanism')

import copy
def position(id):
    return next(i for i,b in enumerate(blocks) if b['id']==id)

def split_stage(id,new_id,start,note,early,later):
    i=position(id)
    a=blocks[i]
    b=copy.deepcopy(a)
    b.update(id=new_id,start=start,note=note)
    early(a)
    later(b)
    blocks.insert(i+1,b)

def reframing(block,shot):
    block['visual']['shots']=[shot]
    block['visual'].pop('performances',None)
    block['cues']={}

split_stage('leave-the-camera','run-alongside','his brother wilbur','Widen as the second brother takes his role.',
    lambda b:reframing(b,camera(2.02,1000,632)),lambda b:None)
split_stage('shutter','release-detail','orville has already','Show the shutter and the handoff as a closer detail.',
    lambda b:reframing(b,camera(1.4,1000,642)),lambda b:None)
i=position('outer-banks')
kitty=copy.deepcopy(blocks[i])
kitty.update(id='kitty-hawk',start='the photograph is often',note='Locate the name used to catalogue the photograph separately from the launch site.')
kitty['cues']={'pin':'town of kitty hawk'}
kitty['visual'].pop('title',None)
kitty['visual']['map']['view']={'from':dict(center=[-75.7,36.05],width=5)}
kitty['visual']['map']['pins']=[dict(place=[-75.70,36.07],label='Kitty Hawk')]
blocks.insert(i+1,kitty)
i=position('whole-photo')
hero=blocks[i]
hero['cues']={}
photo('rail-on-photo','it sits behind the machine','Inspect the rail as a detail distinct from the entire photograph.',
      [first],'launch-rail-detail','the rail behind the machine',show_host='the setup begins')
blocks.insert(i+1,blocks.pop())
split_stage('soft-sand','dolly-on-rail','the wrights put the wheels','Focus on the truck and its firm running surface.',
    lambda b:reframing(b,camera(1.5,1130,680)),lambda b:None)
split_stage('rail-length','skids-on-truck','skids rested on the truck','Show where the aircraft rests on the wheeled truck.',
    lambda b:reframing(b,camera(1.12,1130,640)),lambda b:reframing(b,camera(1.76,1270,674)))
split_stage('roll','truck-underneath','the truck was still underneath','Keep the dolly in frame after the forward roll.',
    lambda b:None,lambda b:reframing(b,camera(1.65,880,673)))
truck=blocks[position('truck-underneath')]['visual']['props']
for item in truck[1:]:
    item['x']=830
    item.pop('moves',None)
split_stage('lift','what-stays-behind','the parts you need','Reframe the rail and the stopped truck after the machine leaves.',
    lambda b:b['visual'].update(shots=[camera(1.37,1000,648)]),lambda b:reframing(b,camera(1.72,715,675)))
blocks[position('lift')]['cues'].pop('stay',None)
airborne=blocks[position('what-stays-behind')]['visual']['props'][-1]
airborne.update(x=515,y=575)
airborne.pop('moves')
blocks[position('stall')]['start']='that attempt started down'
i=position('stall')
explain('repair','the brothers repaired it','Distinguish the repair from the failed attempt.',[history],
        'back to the test site',['damaged flyer','repair','next trial'],['return to the camp','prepare for another test'])
blocks.insert(i+1,blocks.pop())
blocks[0].pop('start')
blocks[position('release-detail')]['effects']=[dict(file='assets/sfx/camera.wav',cue='shutter',volume=.13)]
blocks[position('roll')]['effects']=[dict(file='assets/sfx/roll.wav',cue='roll',volume=.095)]
chapter_plan=dict(script=lines,blocks=blocks,chapters=[
    dict(startBlock='tripod',title='The camera waits'),
    dict(startBlock='soft-sand',title='How the rail worked'),
    dict(startBlock='pilot-detail',title='Four flights on one morning'),
    dict(startBlock='telegram-map',title='What the records say'),
])
save('scratch/plan.json',chapter_plan)
with Image.open(project/(media+'first-flight.jpg')) as image:
    image.crop((130,235,940,625)).save(project/(media+'rail-and-wing.jpg'),quality=94)
p=project/'script.md'
p.write_text('# The Camera and the Wright Flyer\n\n'+'\n\n'.join(lines)+'\n',encoding='utf-8')
base_manifest=json.loads((project/'scenes.json').read_text(encoding='utf-8'))
alignment=json.loads((project/'scratch/alignment.tight.json').read_text(encoding='utf-8'))['narration']
base_manifest.update(audio=alignment['audio'],words='audio/narration.tight.words.json')
save('audio/narration.tight.words.json',alignment['words'])
save('audio/narration.tight.levels.json',dict(rate=100,levels=levels(decode_audio(project/alignment['audio']))))
save('scenes.json',base_manifest)
registered=json.loads((project/'assets/index.json').read_text(encoding='utf-8'))
files={
    'assets/maps/atlantic.jpg':(nasa,'NASA GIBS','us-government','map'),
    media+'first-flight.jpg':(first,credit,'public-domain','document'),
    media+'first-flight-detail.jpg':(first,credit,'public-domain','document'),
    media+'launch-rail-detail.jpg':(first,credit,'public-domain','document'),
    media+'rail-and-wing.jpg':(first,credit,'public-domain','document'),
    media+'third-flight.jpg':(loc,credit,'public-domain','document'),
    media+'fourth-flight.jpg':(fourth,credit,'public-domain','document'),
    media+'telegram_full.jpg':(telegram,credit,'public-domain','document'),
}
for file,(source, attribution, license, kind) in files.items():
    if not any(entry['file']==file for entry in registered['assets']):
        registered['assets'].append(dict(file=file,kind=kind,title=Path(file).stem,source=source,credit=attribution,license=license))
save('assets/index.json',registered)
