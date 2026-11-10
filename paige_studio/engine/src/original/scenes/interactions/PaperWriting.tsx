import {OriginalCharacter, ORIGINAL_CAST, type CharacterLook} from '../../characters/OriginalCharacter';
import {WritingDesk} from '../../props/furniture/WritingDesk';
import {WRITER, writingAt, inkPoints, type WritingStyle} from '../../actions/props/writing';
import {bodyAt} from '../../rig/posture';
import {contactWrist} from '../../rig/contact';

const PenHand=({skin}:{skin:string})=><g strokeLinejoin="round">
  {/* Pen behind fingers. Its nib endpoint is exactly (36,26). */}
  <path d="M-3-31L1-34L36 22L36 26L32 24Z" fill="#414b48" stroke="#302b31" strokeWidth={1.3}/>
  <path d="M30 17L36 22L36 26L32 24Z" fill="#ba9a5d" stroke="#594c37" strokeWidth={0.8}/>
  <path d="M0-9L10-10L20-3Q27 0 23 5L17 5Q23 12 15 15L2 10Z" fill={skin} stroke="#302b31" strokeWidth={1.7}/>
  <path d="M8-3L17 2M7 3L15 8" fill="none" stroke="#80533f" strokeWidth={1.1}/>
</g>;

export const PaperWriting=({t,style='note',look=ORIGINAL_CAST[0]}:{t:number;style?:WritingStyle;look?:CharacterLook})=>{
  const action=writingAt(t,style);
  const body=bodyAt({t,walking:false,reaction:action.reaction});
  const front=contactWrist(action.wrist,WRITER.x,WRITER.y,WRITER.scale,1,body.bob,body.rotation);
  const back=contactWrist([734,514],WRITER.x,WRITER.y,WRITER.scale,1,body.bob,body.rotation);
  return <g>
      <ellipse cx={WRITER.x+8} cy={821} rx={60} ry={8} fill="#514b40" opacity={0.18}/>
      <WritingDesk/>
      {[0,1].map(stroke=><polyline key={stroke} points={inkPoints(t,style,stroke).map(p=>p.join(',')).join(' ')}
        fill="none" stroke="#3b4341" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>)}
      <g transform={`translate(${WRITER.x},${WRITER.y}) scale(${WRITER.scale}) translate(-240,-754)`}>
        <OriginalCharacter t={t} walking={false} look={look} reaction={action.reaction} headPitch={action.headPitch}
          backHandTarget={back} backHandAngle={-body.rotation} backHandAttachment={<g stroke="#302b31" strokeWidth={1.5}>
            <path d="M0-7L12-8L28-2Q33 3 28 6L11 6L2 9Z" fill={look.skin}/>
            <path d="M15-1L27 2M12 3L25 5" stroke="#80533f" strokeWidth={1}/>
          </g>}
          frontHandTarget={front} frontHandAngle={action.angle-body.rotation} frontHandAttachment={<PenHand skin={look.skin}/>}/>
      </g>
  </g>;
};
