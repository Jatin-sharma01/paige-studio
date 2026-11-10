import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {join,resolve,dirname,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {MusicService} from './music';
import {scenesHash} from '../../cli/project';
const dir=mkdtempSync(join(tmpdir(),'paige-music-service-'));
try {
  mkdirSync(join(dir,'audio'));
  const data={audio:'audio/voice.wav',words:'audio/words.json',scenes:[{id:'s001',start:0,end:6,layout:'full',layers:[]}]};
  const raw=JSON.stringify(data);writeFileSync(join(dir,'scenes.json'),raw);
  assert.equal(scenesHash(dir),createHash('sha1').update(raw).digest('hex').slice(0,12),'Legacy approval hashes changed');
  writeFileSync(join(dir,'audio/voice.wav'),'voice');writeFileSync(join(dir,'audio/words.json'),'[]');writeFileSync(join(dir,'audio/music.wav'),'music');
  writeFileSync(join(dir,'audio/music.json'),JSON.stringify({version:1,moods:['calm'],underDb:24,voice:'audio/voice.wav',voiceSha256:createHash('sha256').update('voice').digest('hex'),duration:6,chapterStarts:[0]}));
  const music=new MusicService('fixture',dir),initial=music.state();assert.equal(initial.available,true);assert.equal(initial.stale,false);
  assert.equal(music.enable(true).enabled,true);assert.deepEqual(JSON.parse(readFileSync(join(dir,'scenes.json'),'utf8')).scenes,data.scenes);
  const before=scenesHash(dir);writeFileSync(join(dir,'audio/music.wav'),'different-music');assert.notEqual(scenesHash(dir),before,'Music changes did not stale approval');
  assert.equal(music.enable(false).enabled,false);
  assert.throws(()=>music.generate({moods:['invalid'],underDb:24}),/known moods/);
  writeFileSync(join(dir,'audio/voice.wav'),'different-voice');assert.equal(music.state().stale,true);
  writeFileSync(join(dir,'release.json'),'{"delivery":{"state":"delivered"}}');assert.throws(()=>music.enable(true),/frozen/);
}finally{assert.equal(dirname(resolve(dir)),resolve(tmpdir()));assert.ok(basename(dir).startsWith('paige-music-service-'));rmSync(dir,{recursive:true,force:true});}
console.log('Music service settings, stale-score detection, enable/disable, audio-aware approval and freeze tests passed.');
