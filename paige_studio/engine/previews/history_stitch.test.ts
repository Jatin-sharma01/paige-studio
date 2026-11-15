import assert from 'node:assert/strict';
import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, mkdirSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {guardHistoryFinal} from '../../cli/historyStillCache';
import {planSegments, stitch} from '../../cli/historyStitch';
import type {HistoryProps} from '../src/history/Player';

test('history final requires the owner marker', t => {
  const dir = mkdtempSync(join(tmpdir(), 'history-'));
  t.after(() => rmSync(dir,{recursive:true,force:true}));
  writeFileSync(join(dir,'scenes.json'), JSON.stringify({format:'history'}));
  assert.throws(() => guardHistoryFinal(dir), /FINAL_OK/);
  writeFileSync(join(dir,'scenes.json'), '{}');
  guardHistoryFinal(dir);
});

test('one edit replaces one segment and ordered concat preserves decoded frames', t => {
  const dir = mkdtempSync(join(tmpdir(), 'segments-'));
  t.after(() => rmSync(dir,{recursive:true,force:true}));
  const cache = join(dir,'cache');
  mkdirSync(cache);
  const names = ['argue','bang_gavel','bow'];
  const props: HistoryProps = {shots:names.map(title => ({template:'chapter',chapters:names,index:0,title,dur:2}))};
  const plan = (keys:string[]) => planSegments(props,'engine',dir,cache,keys);
  const first = plan([]);
  const encode = (file:string, name:string) => execFileSync('ffmpeg',['-v','error','-loop','1','-framerate','30','-i',
    'engine/previews/golden/action.'+name+'.png','-frames:v','60','-vf','scale=160:90','-c:v','ffv1',file]);
  first.forEach((row,i) => encode(row.file,names[i]));
  const keys = first.map(row => row.key);
  assert.ok(plan(keys).every(row => !row.changed && !row.render));
  props.shots[1] = {...props.shots[0]};
  const next = plan(keys);
  assert.deepEqual(next.filter(row => row.changed).map(row => row.shot),[2]);
  assert.deepEqual(next.filter(row => row.render).map(row => row.shot),[2]);
  encode(next[1].file,names[0]);
  const output = join(dir,'joined.mkv');
  stitch(next.map(row => row.file),output);
  assert.equal(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-count_frames','-show_entries','stream=nb_read_frames','-of','csv=p=0',output],{encoding:'utf8'}).trim(),'180');
  const frames = (file:string) => execFileSync('ffmpeg',['-v','error','-i',file,'-f','framemd5','-'],{encoding:'utf8'})
    .split(/\r?\n/).filter(line => /^0,/.test(line)).map(line => line.split(',').at(-1));
  assert.deepEqual(frames(output),next.flatMap(row => frames(row.file)));
});
