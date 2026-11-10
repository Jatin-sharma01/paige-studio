import {PeriodProp} from '../PeriodProps';

/** Tool behind palm, thumb/finger contour over handle. Origin = sleeve wrist. */
export const HammerGrip=({skin}:{skin:string})=><g stroke="#302b31" strokeWidth={1.8} strokeLinejoin="round">
  <path d="M-1-10L8-11Q15-14 21-8L22 7Q15 14 7 10L0 7Z" fill={skin}/>
  <path d="M7-6L17-5M8-1L18 0M8 4L17 5M4-9Q11-5 7 3" fill="none" stroke="#80533f" strokeWidth={1.2}/>
</g>;
export const HeldHammer=({skin}:{skin:string})=><g>
  <g transform="translate(12,32)"><PeriodProp kind="hammer"/></g>
  <HammerGrip skin={skin}/>
</g>;
