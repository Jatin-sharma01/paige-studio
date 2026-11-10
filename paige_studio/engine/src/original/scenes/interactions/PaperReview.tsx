import {OriginalCharacter, ORIGINAL_CAST, type CharacterLook} from '../../characters/OriginalCharacter';
import {DocumentProp} from '../../props/documents/DocumentProp';
import {bodyAt} from '../../rig/posture';
import {contactWrist} from '../../rig/contact';
import {readingAt, READER, PAPER_WRIST} from '../../actions/props/reading';
import type {Point} from '../../rig/motion';

const PointingHand=({skin}:{skin:string})=><g fill={skin} stroke="#302b31" strokeWidth={1.6} strokeLinejoin="round">
  <path d="M0-9L12-10L21-7L34-7Q40-6 37-3L22 0L25 5Q25 13 17 14L3 10Z"/>
  <path d="M13 0L19 3M12 5L18 8" fill="none" stroke="#80533f" strokeWidth={1.1}/>
</g>;

export const PaperReview=({t,readerLook=ORIGINAL_CAST[0],listenerLook=ORIGINAL_CAST[3]}:{t:number;readerLook?:CharacterLook;listenerLook?:CharacterLook})=>{
  const action=readingAt(t),look=readerLook;
  const body=bodyAt({t,walking:false});
  const local=(point:Point)=>contactWrist(point,READER.x,READER.y,READER.scale,1,body.bob,body.rotation);
  const aim=local(action.wrist),back=local(PAPER_WRIST);
  const front:Point=[12+(aim[0]-12)*action.reach,505+(aim[1]-505)*action.reach];
  return <g>
      <ellipse cx={658} cy={821} rx={56} ry={8} fill="#514b40" opacity={0.18}/>
      <ellipse cx={1018} cy={821} rx={56} ry={8} fill="#514b40" opacity={0.18}/>
      <g transform={`translate(${READER.x},${READER.y}) scale(${READER.scale}) translate(-240,-754)`}>
        <OriginalCharacter t={t} walking={false} look={look} headPitch={action.headPitch}
          backHandTarget={back} backHandAngle={-body.rotation}
          backHandAttachment={<g>
            <g transform="translate(60,-18)"><DocumentProp kind="paper"/></g>
            <path d="M-1-10L7-10Q14-14 20-9L24-2Q25 4 19 5L11 4L6 9L0 7Z" fill={look.skin} stroke="#302b31" strokeWidth={1.6}/>
          </g>}
          frontHandTarget={front} frontHandAngle={action.angle-body.rotation}
          frontHandAttachment={<PointingHand skin={look.skin}/>}/>
      </g>
      <g transform="translate(1010,820) scale(-1.1,1.1) translate(-240,-754)">
        <OriginalCharacter t={t+0.7} walking={false} look={listenerLook} headPitch={action.headPitch*0.45}/>
      </g>
  </g>;
};
