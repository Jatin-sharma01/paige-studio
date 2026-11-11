import type {CharacterInScene, StageScene} from '../../../schema';
import {ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import type {Point} from '../../rig/motion';
import type {Locomotion} from '../../rig/posture';

export const STAGE_POSES = new Set(['stand','point','gesture','present','explain','offer','think','shrug','armsCrossed','cheer','angry','nervous','shocked','fist','sad','kneel']);

// A held one-knee pose: rear knee and both shoe soles share the floor. This is
// entered by a cut, not a standing-to-kneeling transition. Two118px leg segments.
export const KNEEL_HOLD:Locomotion={elapsed:0,blend:0,pose:{x:0,pelvis:622,feet:[[95,740],[-118,740]],shoeAngles:[0,0]}};

/** Deliberately bounded adapter: never silently discard authored contact, travel,
 * camera or prop actions. Such shots keep their existing renderer until authored.
 */
export function assertOriginalStage(scene:StageScene) {
  const setup=scene.originalStage;
  if(!setup || !['civic','rally','west-wing','meeting-room','election-night','dunes','workshop'].includes(setup.setting) || setup.cast.length!==scene.characters.length || !setup.cast.length)throw new Error('Original stage needs one explicit identity per actor and a known setting');
  const stagedAction=setup.setting==='dunes' || setup.setting==='workshop';
  if(scene.cutouts?.length || scene.background?.image || (!stagedAction && (scene.objects?.length || scene.camera))
    || scene.camera?.keys?.some(key=>key.follow!==undefined))throw new Error('This original stage needs a drawn set and supported camera and props');
  scene.characters.forEach((c,i)=>{
    if(!Number.isInteger(setup.cast[i]) || !ORIGINAL_CAST[setup.cast[i]])throw new Error('Unknown original actor');
    if(!STAGE_POSES.has(c.pose ?? 'stand') || (!stagedAction && c.keys?.length) || c.hold || c.talk)throw new Error('Author this actor action before enabling original stage');
    let previous=-1;
    for(const key of c.keys ?? []){
      if(!Number.isFinite(key.at) || key.at<0 || key.at<=previous || key.at>=scene.end-scene.start
        || !key.pose || !STAGE_POSES.has(key.pose) || Object.keys(key).some(field=>field!=='at' && field!=='pose'))
        throw new Error('Original stage performance keys need ordered times and supported poses.');
      previous=key.at;
    }
    if(!Number.isFinite(c.x) || !Number.isFinite(c.scale ?? 1) || (c.scale ?? 1)<=0)throw new Error('Invalid original stage placement');
  });
}

/** Own expressive profile poses, not motion capture or lip sync. Each gesture
 * has a held silhouette plus a smooth, staggered accent rather than a reset loop.
 */
export function stagePerformance(t:number,actor:CharacterInScene,index:number) {
  let pose=actor.pose ?? 'stand';
  for(const key of actor.keys ?? []){
    if(key.at>t) break;
    pose=key.pose ?? pose;
  }
  const local=t+index*.47;
  const pulse=(1-Math.cos(local*1.45))*.5;
  const concern=['angry','nervous','shocked','sad','think'].includes(pose);
  const explaining=['point','gesture','present','explain','offer','shrug'].includes(pose);
  const raised=pose==='cheer' || pose==='fist';
  const frontHandTarget:Point|undefined=raised?[24+4*Math.sin(local),268+6*pulse]:pose==='think'?[21,329]:pose==='armsCrossed'?[19,431]:undefined;
  const backHandTarget:Point|undefined=pose==='cheer'?[-28,276+7*pulse]:pose==='armsCrossed'?[-14,421]:undefined;
  return {
    gesture:explaining?.35+.35*pulse:0,
    reaction:concern?.22+.12*pulse:0,
    headPitch:pose==='sad'?7:pose==='think'?3:Math.sin(local*.8)*1.5,
    expression:concern?'concerned' as const:pose==='cheer'?'pleasant' as const:'neutral' as const,
    frontHandTarget,backHandTarget,
    locomotion:pose==='kneel'?KNEEL_HOLD:undefined,
  };
}
