import {spawn,type ChildProcess} from 'node:child_process';
import {existsSync,readFileSync,statSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {ROOT} from '../../cli/project';
import {withProjectWrite,atomicText} from '../../cli/projectWrite';
import type {MusicSettings,MusicState} from '../shared/music';

export class MusicService {
  private child:ChildProcess|null=null;
  private job:MusicState['job']={state:'idle'};
  private voiceCache={stamp:'',digest:''};
  constructor(private name:string,private dir:string){}
  busy(){return this.job.state==='running';}
  state():MusicState {
    const document=JSON.parse(readFileSync(join(this.dir,'scenes.json'),'utf8'));
    const configFile=join(this.dir,'audio/music.json'),config=existsSync(configFile)?JSON.parse(readFileSync(configFile,'utf8')):{};
    const available=existsSync(join(this.dir,'audio/music.wav'));
    const release=join(this.dir,'release.json'),readOnly=existsSync(release) && JSON.parse(readFileSync(release,'utf8')).delivery?.state==='delivered';
    const starts=[0,...document.scenes.filter((s:{template?:string})=>s.template==='full-chapter-card').map((s:{start:number})=>s.start)];
    const voicePath=join(this.dir,document.audio ?? 'audio/voice.tight.wav');
    if(available && existsSync(voicePath)) {
      const info=statSync(voicePath),stamp=`${voicePath}:${info.size}:${info.mtimeMs}`;
      if(this.voiceCache.stamp!==stamp)this.voiceCache={stamp,digest:createHash('sha256').update(readFileSync(voicePath)).digest('hex')};
    }
    const stale=available && (config.voiceSha256!==this.voiceCache.digest || config.voice!==document.audio || config.duration!==Math.max(...document.scenes.map((s:{end:number})=>s.end)) || JSON.stringify(config.chapterStarts)!==JSON.stringify(starts));
    return {settings:{moods:config.moods ?? ['tension','calm','drive'],underDb:config.underDb ?? 24},available,enabled:!!document.music,readOnly,stale,previewUrl:available?`/project/audio/music.wav?v=${statSync(join(this.dir,'audio/music.wav')).mtimeMs}`:undefined,job:this.job};
  }
  private writable(){if(this.state().readOnly)throw new Error('Delivered project is frozen; reopen it before changing music');}
  generate(settings:MusicSettings) {
    this.writable();if(this.busy())throw new Error('Music generation is already running');
    if(!settings || !Array.isArray(settings.moods) || !settings.moods.length || settings.moods.length>30 || settings.moods.some(m=>!['calm','drive','tension','bright'].includes(m)) || !Number.isFinite(settings.underDb) || settings.underDb<12 || settings.underDb>40)throw new Error('Choose known moods and a level12–40dB below narration');
    this.job={state:'running'};
    const child=spawn(process.env.PAIGE_PYTHON ?? (process.platform==='win32'?'python':'python3'),[join(ROOT,'agents/sound/sound.py'),this.name,'music',settings.moods.join(','),String(settings.underDb)],{cwd:ROOT,windowsHide:true});
    this.child=child;let message='';
    const record=(data:Buffer)=>{message=(message+data.toString()).slice(-3000);};child.stdout.on('data',record);child.stderr.on('data',record);
    child.on('error',e=>{this.job={state:'failed',note:e.message};this.child=null;});
    child.on('close',code=>{this.job={state:code===0?'done':'failed',note:message.trim().split(/\r?\n/).slice(-2).join(' ')};this.child=null;});
    return this.state();
  }
  enable(enabled:boolean) {
    return withProjectWrite(this.dir,()=>this.enableUnlocked(enabled));
  }
  private enableUnlocked(enabled:boolean) {
    this.writable();if(this.busy())throw new Error('Wait for music generation');
    if(enabled && !this.state().available)throw new Error('Generate music first');
    const path=join(this.dir,'scenes.json'),data=JSON.parse(readFileSync(path,'utf8'));
    if(enabled)data.music='audio/music.wav';else delete data.music;
    atomicText(path,JSON.stringify(data,null,1)+'\n');return this.state();
  }
  stop(){this.child?.kill();}
}
