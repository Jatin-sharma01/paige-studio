import {useId, type ReactNode} from 'react';
import {HistoricalSetting} from './HistoricalSetting';

export type WorkroomLight = 'day' | 'dusk';

/** Generic workroom in 1600×900 world coordinates. The window motivates the key light. */
export const PeriodWorkroom = ({light, children}: {light: WorkroomLight; children: ReactNode}) => {
  const id = useId();
  const dusk = light === 'dusk';
  return <>
    <defs>
      <radialGradient id={`${id}-window`} cx=".19" cy=".33" r=".68">
        <stop stopColor={dusk ? '#ffd099' : '#fff2c8'} stopOpacity={dusk ? .31 : .26}/>
        <stop offset=".48" stopColor="#ffdbad" stopOpacity={.09}/>
        <stop offset="1" stopColor="#ffdbad" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id={`${id}-ambient`} cx=".42" cy=".52" r=".67">
        <stop offset=".28" stopColor="#182635" stopOpacity={dusk ? .17 : 0}/>
        <stop offset="1" stopColor="#182635" stopOpacity={dusk ? .65 : .32}/>
      </radialGradient>
      <linearGradient id={`${id}-spill`} x2="1" y2="1">
        <stop stopColor="#ffdfa7" stopOpacity={dusk ? .29 : .39}/>
        <stop offset="1" stopColor="#ffdfa7" stopOpacity="0"/>
      </linearGradient>
    </defs>
    <HistoricalSetting kind="workshop" activity={<>
      <path d="M588 556h460v12H588z" fill="#806748" opacity={.63}/>
      <path d="M590 555h458M590 568h458" stroke="#e0c89d" strokeWidth={2} opacity={.5}/>
      <path d="M122 592h319l355 226H337z" fill={`url(#${id}-spill)`}/>
      <path d="M265 592h13l270 214h-18z" fill="#756043" opacity={dusk ? .15 : .09}/>
    </>}>{children}</HistoricalSetting>
    <rect width={1600} height={900} fill={`url(#${id}-ambient)`}/>
    <rect width={1600} height={900} fill={`url(#${id}-window)`} style={{mixBlendMode: 'screen'}}/>
  </>;
};
