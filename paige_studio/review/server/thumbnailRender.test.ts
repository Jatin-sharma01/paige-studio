import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {join,resolve,dirname,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {ROOT} from '../../cli/project';
import {THUMB_LAYOUTS,thumbnailElements,type ThumbnailDesign} from '../shared/thumbnailBuilder';
const root=mkdtempSync(join(tmpdir(),'paige-thumb-render-')),out=join(ROOT,'out/studio_checks/thumbnail_designs');
mkdirSync(out,{recursive:true});
try {
  const base:ThumbnailDesign={layout:'split-focus',title:'Fixture only',headline:'THE DECISION',image:'assets/images/main.png',comparisonImage:'assets/images/other.png',accent:'#e3b54d',focus:[.35,.5],secondFocus:[.5,.5],zoom:1.15};
  const designs=THUMB_LAYOUTS.map(layout=>({id:layout.id,layers:thumbnailElements({...base,layout:layout.id})}));
  const script=`
import sys,json
from pathlib import Path
from PIL import Image,ImageDraw
sys.path.insert(0,str(Path(sys.argv[1])/'agents/thumbs'))
from thumbs import draw
root,out=Path(sys.argv[2]),Path(sys.argv[3])
(root/'assets/images').mkdir(parents=True)
for name,colors in [('main',['#7d5b47','#b0bec1','#4b676d']),('other',['#384c66','#ba9c75','#819979'])]:
    im=Image.new('RGB',(1600,1100));d=ImageDraw.Draw(im)
    for i,color in enumerate(colors):d.rectangle([i*534,0,(i+1)*534,1100],fill=color)
    d.rounded_rectangle([420,190,1120,910],radius=25,fill='#e4dbc4',outline='#48483e',width=14)
    for y in range(300,800,90):d.line([500,y,1030,y],fill='#8d897a',width=18)
    im.save(root/f'assets/images/{name}.png')
for spec in json.load(sys.stdin):
    im=draw(spec,{'dir':root})
    assert im.size==(1920,1080)
    if spec['id']=='split-focus':assert im.getpixel((1045,600))==(227,181,77) and im.getpixel((1880,1040))==(17,19,24)
    if spec['id']=='evidence-banner':assert im.getpixel((100,770))==(227,181,77)
    if spec['id']=='contrast-panels':assert im.getpixel((960,800))==(227,181,77)
    im.save(out/(spec['id']+'.png'))
    im.resize((320,180)).save(out/(spec['id']+'_feed.png'))
print('Three native thumbnail layouts rendered with exact canvas, frame boundaries, accent seams and320px feed proofs.')
`;
  const result=spawnSync(process.env.PAIGE_PYTHON ?? (process.platform==='win32'?'python':'python3'),['-X','utf8','-c',script,ROOT,root,out],{cwd:ROOT,input:JSON.stringify(designs),encoding:'utf8',windowsHide:true});
  assert.equal(result.status,0,result.stdout+'\n'+result.stderr);console.log(result.stdout.trim());console.log(out);
} finally {
  assert.equal(dirname(resolve(root)),resolve(tmpdir()));assert.ok(basename(root).startsWith('paige-thumb-render-'));rmSync(root,{recursive:true,force:true});
}
