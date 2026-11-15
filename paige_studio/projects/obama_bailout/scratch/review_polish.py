"""Episode 13 chapter and editorial corrections. Keep the aligned voice boundaries."""
from pathlib import Path

def apply_review_polish(document, project):
    shots={s['id']:s for s in document['scenes']}
    chapters=[layer for s in document['scenes'] for layer in s.get('layers',[]) if layer['layer']=='chapter']
    if len(chapters)!=7:
        raise ValueError('Expected seven numbered chapters after the cold open')
    for number,layer in enumerate(chapters,1):
        layer.update(n=number,total=len(chapters))

    def full(sid, template, layers):
        scene=shots[sid]
        previous=dict(scene)
        scene.clear()
        scene.update({k:previous[k] for k in ('id','start','end','note','transition','transitionColor','sfx','year') if k in previous})
        scene.update(layout='full',template=template,layers=layers)
        return scene

    def card(text,at=0,sub=None):
        return dict(layer='card',text=text,at=at,**({'sub':sub} if sub else {}))

    first_chapter=shots['s019']
    chapter,photo=first_chapter['layers']
    chapter['title']='The Iowa Miracle'
    first_chapter['layers']=[chapter]
    photo.pop('at',None)
    scene=full('s020','full-broll-image',[photo])
    scene['background']=dict(first_chapter['background'])
    scene['note']='Archival caucusgoers in Iowa City after the chapter title.'

    full('s033','full-flow',[dict(layer='flow',title='Campaign fundraising',
         nodes=[dict(label='Small donors'),dict(label='Online donations'),dict(label='Campaign')],
         links=[{'from':0,'to':1},{'from':1,'to':2}],times=[.5,2])])
    # This two-second cut repeated the same donor caption as the preceding shot.
    shots['s033']['end']=shots['s034']['end']
    document['scenes']=[s for s in document['scenes'] if s['id']!='s034']
    full('s035','full-title-drop',[dict(layer='title',text='Red America?\nBlue America?',icons=0)])
    full('s037','full-panel',[
         card('The videotape'),card('ABC News airs sermon clips',5.99),
         card('Trinity United Church of Christ',9.51),
         card('Reverend Jeremiah Wright',18.19)])
    portrait='assets/fit/rahm_emanuel_wsj_conference_2008_1920.jpg'
    if not (Path(project)/portrait).is_file():
        raise ValueError('Missing registered Emanuel portrait')
    scene=full('s191','full-broll-image',[dict(layer='image',file=portrait,fit='contain',
        move=dict(from_=[.5,.5,.96],to=[.5,.5,1]))])
    move=scene['layers'][0]['move']
    move['from']=move.pop('from_')
    scene['note']='Official portrait of Rahm Emanuel during narration on his appointment.'
    scene['background']=dict(image=portrait,blur=24,dim=.33)
    scene['caption']=dict(text='Rahm Emanuel',at=3.53)
    full('s192','full-panel',[card('Wall Street Journal conference'),card('A crisis as an opportunity',7.3)])
    full('s193','full-title-drop',[dict(layer='title',text='An opportunity\nto act',icons=0)])
    full('s198','full-panel',[card('Timothy Geithner',sub='New York Fed and the Wall Street bailouts')])
    full('s199','full-panel',[card('Lawrence Summers',sub='Repeal of Glass–Steagall')])
    full('s058','full-panel',[card('A private fundraiser'),card('San Francisco',2.17),
         card('Mayhill Fowler records the response',10.03),card('Small-town jobs disappear',17.93)])
    full('s169','full-panel',[card('McCain faces the economic crisis'),
         card('September 24, 2008',6.75),card('McCain suspends his campaign',10.76)])
    full('s237','full-stats-row',[dict(layer='stats',title='Making Work Pay tax credit',
         items=[dict(value='$400',label='Single workers'),dict(value='$800',label='Couples')],
         at=0,times=[4.48,8.02])])
    full('s275','full-panel',[card('A different approach'),
         card('The White House rules out mailing checks',8.85),
         card('A lump sum could go toward debt',15.49)])
    return document
