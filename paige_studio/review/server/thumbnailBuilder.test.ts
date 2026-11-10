import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,symlinkSync} from 'node:fs';
import {join,resolve,dirname,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {readThumbnailBuilder,saveThumbnailBuilder} from './thumbnailBuilder';
import {THUMB_LAYOUTS,thumbnailElements,type ThumbnailDesign} from '../shared/thumbnailBuilder';
const root=mkdtempSync(join(tmpdir(),'paige-thumb-builder-')),dir=join(root,'project');
try {
  mkdirSync(join(dir,'assets/images'),{recursive:true});
  writeFileSync(join(dir,'assets/images/test.png'),Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==','base64'));
  const base:ThumbnailDesign={layout:'split-focus',title:'A sourced video title',headline:'THE DECISION',image:'assets/images/test.png',comparisonImage:'assets/images/test.png',accent:'#e3b54d',focus:[.5,.5],secondFocus:[.5,.5],zoom:1};
  const untouched={id:'custom',slug:'custom',layers:[{kind:'text',text:'Keep this'}]};
  writeFileSync(join(dir,'thumbnails.json'),JSON.stringify({thumbnails:[untouched],picked:['custom'],people:{keep:{name:'Keep'}}}));
  for(const layout of THUMB_LAYOUTS) {
    const prior=readThumbnailBuilder(dir),result=saveThumbnailBuilder(dir,{revision:prior.revision,design:{...base,layout:layout.id}});
    assert.equal(result.designs.at(-1)?.design.layout,layout.id);
    const after=JSON.parse(readFileSync(join(dir,'thumbnails.json'),'utf8'));
    assert.deepEqual(after.thumbnails[0],untouched);assert.deepEqual(after.picked,['custom']);assert.equal(after.people.keep.name,'Keep');
    assert.throws(()=>saveThumbnailBuilder(dir,{revision:prior.revision,design:base}),/changed/);
    const update=saveThumbnailBuilder(dir,{revision:result.revision,id:result.id,design:{...base,layout:layout.id,headline:'ANOTHER DECISION'}});
    assert.equal(update.designs.length,result.designs.length,'Edit must replace its own draft, not duplicate it');
    for(const layer of thumbnailElements({...base,layout:layout.id}))if(layer.kind==='frame' || layer.kind==='box') {
      assert.ok(Number(layer.x)>=0 && Number(layer.y)>=0);
      assert.ok(Number(layer.x)+Number(layer.w)<=1920 && Number(layer.y)+Number(layer.h)<=1080,'Elements stay in the canvas');
    }
  }
  const state=readThumbnailBuilder(dir),bytes=readFileSync(join(dir,'thumbnails.json'),'utf8');
  for(const design of [{...base,image:'assets/images/../../secret.png'},{...base,headline:'one two three four'},{...base,zoom:12},{...base,focus:[NaN,0]},{...base,layout:'unknown'},{...base,image:'assets/images/missing.png'},{...base,unexpected:true}]) {
    assert.throws(()=>saveThumbnailBuilder(dir,{revision:state.revision,design}));assert.equal(readFileSync(join(dir,'thumbnails.json'),'utf8'),bytes);
  }
  assert.throws(()=>saveThumbnailBuilder(dir,{revision:state.revision,id:'custom',design:base}),/authored layers/);
  mkdirSync(join(root,'outside'));writeFileSync(join(root,'outside/other.png'),'outside');
  symlinkSync(join(root,'outside'),join(dir,'assets/images/linked'),'junction');
  assert.throws(()=>saveThumbnailBuilder(dir,{revision:state.revision,design:{...base,image:'assets/images/linked/other.png'}}),/outside/);
  writeFileSync(join(dir,'release.json'),JSON.stringify({delivery:{state:'delivered'}}));
  assert.equal(readThumbnailBuilder(dir).readOnly,true);
  assert.throws(()=>saveThumbnailBuilder(dir,{revision:state.revision,design:base}),/frozen/);
  assert.equal(readFileSync(join(dir,'thumbnails.json'),'utf8'),bytes);
  writeFileSync(join(dir,'thumbnails.json'),'{broken');assert.throws(()=>readThumbnailBuilder(dir));
  assert.equal(readFileSync(join(dir,'thumbnails.json'),'utf8'),'{broken');
} finally {
  assert.equal(dirname(resolve(root)),resolve(tmpdir()));assert.ok(basename(root).startsWith('paige-thumb-builder-'));rmSync(root,{recursive:true,force:true});
}
console.log('Thumbnail native layouts: preservation, edit/roundtrip, conflicts, validation, junction boundary, frozen and corrupt-file guards pass.');
