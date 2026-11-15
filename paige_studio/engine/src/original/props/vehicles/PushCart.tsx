import {PeriodProp} from '../PeriodProps';
import {CART_AXLES, CART_HANDLES, cartAt} from '../../actions/locomotion/cartMotion';

/** New original push-cart art, distinct from the static tow-cart prop. */
export const PushCart=({t}:{t:number})=>{
  const a=cartAt(t);
  return <g transform={`translate(${a.x},0)`} stroke="#514739" strokeWidth={3} strokeLinejoin="round">
    <path d={`M${CART_HANDLES.back[0]-17} ${CART_HANDLES.back[1]}h42L184 667M${CART_HANDLES.front[0]-17} ${CART_HANDLES.front[1]}h42L195 680`} fill="none" stroke="#755a3d" strokeWidth={8} strokeLinecap="round"/>
    <path d="M169 658H395L406 706H177Z" fill="#a58455"/>
    <path d="M176 674H399M179 690H403M202 659L210 704M369 658L378 705" fill="none" stroke="#715b3f" strokeWidth={2}/>
    <path d="M174 706H405V721H174Z" fill="#6e573b"/>
    <path d="M205 721V765M350 721V765" stroke="#54584e" strokeWidth={7}/>
    <g transform="translate(246,656) scale(.88)"><PeriodProp kind="crate"/></g>
    <g transform="translate(350,656) scale(.9)"><PeriodProp kind="barrel"/></g>
    {CART_AXLES.map((x,i)=><g key={x} transform={`translate(${x},${a.wheelY})`}>
      <circle r={48} fill="#b0915e" stroke="#46473e" strokeWidth={4}/>
      <g transform={`rotate(${a.wheelAngle+i*23})`} stroke="#715939" strokeWidth={4}>
        <path d="M-43 0H43M0-43V43M-30-30L30 30M-30 30L30-30"/>
      </g>
      <circle r={9} fill="#5d6458" stroke="#46473e" strokeWidth={2}/>
      <circle r={3} fill="#a7aa91" stroke="none"/>
    </g>)}
  </g>;
};
