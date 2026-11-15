import {MansionArchitecture, CourthouseArchitecture} from './ExteriorHeroes';
import {CastleArchitecture, CastleForeground} from './Castle';
import {SCENES} from './ExteriorScenes';
import {ExteriorSky} from './ExteriorSky';
import {PalaceArchitecture, PalaceForeground, OldPalaceArchitecture, OldPalaceForeground} from './Palaces';
import {useId} from 'react';
import {EXTERIORS, TIMES, type ExteriorSet} from './exteriorRecipes';
import {Flag, FLAGS, isFlag} from './flags';
import {C, EXTERIOR_PALETTE as P, LIGHT} from './theme';
import {AmbientFront, AmbientSky} from './Ambient';
import {SnowContext} from './ExteriorKit';

const range = (count: number) => Array.from({length: count}, (_, i) => i);

export function exteriorTime(set: ExteriorSet) {
  return set.time && TIMES.includes(set.time) ? set.time : set.kind === 'skyline_night' ? 'night' : 'day';
}

export function ExteriorBack({set, t}: {set: ExteriorSet; t: number}) {
  const facadeClip = useId();
  const capFilter = useId();
  const snowing = set.weather === 'snow';
  const {land, silhouette, detail} = EXTERIORS[set.kind];
  const time = exteriorTime(set);
  const [sky, haze, sun] = P.sky[time];
  const [ground, dark, line] = P.land[set.weather === 'snow' ? 'snow' : set.state === 'dry' ? 'sand' : land];
  const [wall, shadow, glass, trim] = P.facade;
  const night = time === 'night';
  const cloudy = set.weather && set.weather !== 'clear';
  const buildings = ['capitol_dome','executive_mansion','courthouse_steps','palace','parliament_square','financial_district','skyline_day','skyline_night','suburb_street','main_street_small_town','rust_belt_factory','embassy_gate','military_base','motorcade_road'].includes(set.kind);
  const lightY = time === 'dawn' || time === 'dusk' ? 445 : 193;

  return <g>
    {snowing && <defs>
      {/* white cap on every upward edge of the buildings and trees: pixels whose top 4 to 16 px lie just above the shape */}
      <filter id={capFilter} filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080" colorInterpolationFilters="sRGB">
        <feOffset in="SourceAlpha" dy="4" result="a4"/>
        <feOffset in="SourceAlpha" dy="16" result="a16"/>
        <feComposite in="a4" in2="a16" operator="out" result="band"/>
        <feComposite in="band" in2="SourceAlpha" operator="in" result="cap"/>
        <feFlood floodColor={P.snowCap} result="white"/>
        <feComposite in="white" in2="cap" operator="in" result="snow"/>
        <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="snow"/></feMerge>
      </filter>
    </defs>}
    <ExteriorSky set={set} t={t} time={time}/>
    <AmbientSky set={set} t={t} time={time}/>
    <rect y="696" width="1920" height="384" fill={ground}/>
    <path d="M0 826L1920 744V800L0 897Z" fill={dark} opacity=".3"/>
    {!SCENES[set.kind] && set.kind !== 'capitol_dome' && set.kind !== 'port_docks' && set.kind !== 'executive_mansion' && set.kind !== 'courthouse_steps' && set.kind !== 'palace' && set.kind !== 'palace_old' && set.kind !== 'castle' && set.kind !== 'parliament_square' && <>
    <path d={silhouette} fill={buildings ? night ? glass : wall : land === 'snow' ? dark : land === 'water' ? shadow : dark}
      stroke={C.ink} strokeWidth="5" strokeLinejoin="round"/>
    {buildings && <>
      <defs><clipPath id={facadeClip}><path d={silhouette}/></clipPath></defs>
      <g clipPath={`url(#${facadeClip})`}>
        <path d="M0 678H1920V755H0ZM1310 0H1920V690H1720Z" fill={shadow} opacity=".38"/>
        {range(16).map(i => {
          const towers = set.kind.includes('skyline') || set.kind === 'financial_district';
          const x = 135 + i * 113;
          const y = towers ? 240 : 530;
          return <g key={i}>
            {range(towers ? 7 : 2).map(j => <rect key={j} x={x} y={y+j*64} width={towers ? 39 : 29} height={towers ? 26 : 41}
              fill={set.state !== 'closed' && (night || set.state === 'open') && (i*7+j*11)%5 < 3 ? sun : glass} opacity={.44 + (i+j)%3*.15}/>)}
          </g>;
        })}
        <path d="M0 664H1920" stroke={trim} opacity=".6" strokeWidth="6"/>
      </g>
    </>}
    {set.kind === 'main_street_small_town' && range(6).map(i => <path key={i} transform={`translate(${127 + i*283} 550)`} d="M0 0h205l27 48H-27Z" fill={i%2 ? P.land.lawn[1] : P.sky.dusk[1]} stroke={C.ink} strokeWidth="4"/>)}
    {set.kind === 'suburb_street' && <path d="M0 739H1920M0 776H1920M330 776l-68 62m684 -62l-18 62m635 -62l83 62" stroke={line} strokeWidth="13" fill="none"/>}
    {set.kind === 'oil_field' && <path d="M1565 360q-48 -37 0 -102q-6 45 22 52q25 29 -22 50Z" fill={sun}
      transform={`translate(0 ${Math.sin(t*11)*4})`} stroke={P.sky.dusk[0]} strokeWidth="7"/>}
    <path d={detail} fill="none" stroke={land === 'snow' ? trim : C.ink} strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" opacity=".8"/>
    {set.kind === 'rust_belt_factory' && (set.state === 'open'
      ? range(5).map(i => <ellipse key={i} cx={1285 + (i * 42 + t * 29) % 210} cy={176 - (i * 23 + t * 16) % 122} rx={25 + i * 6} ry={15 + i * 3} fill={P.weather.cloud} opacity={.45 - i * .06}/>)
      : <path d="M815 584H1245V696H815ZM815 584L1245 696M1245 584L815 696" stroke={C.ink} strokeWidth="9" fill={shadow}/>)}
    {range(7).map(i => {
      const offset = land === 'water' ? Math.sin(t * 2 + i) * 21 : 0;
      return <path key={i} d={`M${90 + i * 280 + offset} ${817 + i % 3 * 38}h${55 + i * 8}`} fill="none" stroke={line} strokeWidth="6" opacity=".78"/>;
    })}
    {land === 'water' && <>
      <path d="M0 887L1920 842V1080H0Z" fill={P.land.street[0]} stroke={C.ink} strokeWidth="6"/>
      <path d="M0 910L1920 865M145 920l15 64m425 -76l15 64m425 -76l15 64m425 -76l15 64m425 -76l15 64" fill="none" stroke={P.land.street[2]} strokeWidth="6"/>
    </>}
    {land === 'street' && <path d="M0 868H1920" fill="none" stroke={line} strokeWidth="6" strokeDasharray="112 79"/>}
    {land === 'field' && <path d="M800 720L130 1080M900 725L540 1080M1035 725L1160 1080M1150 720L1740 1080" fill="none" stroke={dark} opacity=".6" strokeWidth="9"/>}
    </>}
    <SnowContext.Provider value={snowing}>
    <g filter={snowing ? `url(#${capFilter})` : undefined}>
    {SCENES[set.kind]?.back({t, night, state: set.state, snow: set.weather === 'snow'})}
    {set.kind === 'executive_mansion' && <MansionArchitecture t={t} snow={snowing}/>}
    {set.kind === 'courthouse_steps' && <CourthouseArchitecture snow={snowing}/>}
    {set.kind === 'palace' && <PalaceArchitecture t={t} night={night} snow={snowing}/>}
    {set.kind === 'palace_old' && <OldPalaceArchitecture t={t} snow={snowing}/>}
    {set.kind === 'castle' && <CastleArchitecture t={t} night={night} snow={snowing}/>}
    </g>
    </SnowContext.Provider>
    {isFlag(set.flag) && set.flagSize === 'big' && <g transform={`translate(${960 - FLAGS[set.flag].width * Math.min(1700 / FLAGS[set.flag].width, 9) / 2} ${540 - 50 * Math.min(1700 / FLAGS[set.flag].width, 9)}) scale(${Math.min(1700 / FLAGS[set.flag].width, 9)})`}><Flag name={set.flag} mount="wave" t={t}/></g>}
    {isFlag(set.flag) && set.flagSize !== 'big' && <g transform="translate(1660 478) scale(.82)"><Flag name={set.flag} t={t}/></g>}
    {set.weather !== 'storm' && range(3).map(i => <path key={i}
      transform={`translate(${(t * 45 + 1020 + i * 68) % 2000} ${151 + i * 20})`}
      d={`M-15 ${8 * Math.sin(t * 7 + i)}Q-7 -6 0 3Q7 -6 15 ${8 * Math.sin(t * 7 + i)}`}
      fill="none" stroke={night ? haze : glass} strokeWidth="3"/>)}
  </g>;
}

export function ExteriorFront({set, t}: {set: ExteriorSet; t: number}) {
  const {land} = EXTERIORS[set.kind];
  const [, dark, line] = P.land[set.weather === 'snow' ? 'snow' : land];
  const wet = set.weather === 'rain' || set.weather === 'storm';
  const snow = set.weather === 'snow';
  const fog = set.weather === 'fog' || set.weather === 'dust';
  return <SnowContext.Provider value={snow}><g>
    {SCENES[set.kind]?.front?.({t, night: exteriorTime(set) === 'night', state: set.state, snow: set.weather === 'snow'})}
    {set.kind === 'castle' && <CastleForeground/>}
    {set.kind === 'palace' && <PalaceForeground/>}
    {set.kind === 'palace_old' && <OldPalaceForeground/>}
    {exteriorTime(set) === 'golden' && <rect width="1920" height="1080" fill={LIGHT.golden.tint} opacity={LIGHT.golden.tintOpacity}/>}
    <AmbientFront set={set} t={t} time={exteriorTime(set)}/>
    {exteriorTime(set) === 'night' && <rect width="1920" height="1080" fill={P.sky.night[0]} opacity=".22"/>}
    {fog && range(4).map(i => <path key={i} transform={`translate(${Math.sin(t * .45 + i) * 130},0)`}
      d={`M-180 ${380 + i * 135}Q450 ${280 + i * 135} 1000 ${410 + i * 135}T2100 ${398 + i * 135}v125H-180Z`}
      fill={set.weather === 'dust' ? P.weather.dust : P.weather.cloud} opacity=".32"/>)}
    {(wet || snow) && range(wet ? 100 : 70).map(i => {
      const y = (i * 271 + t * (wet ? 820 : 112)) % 1120 - 20;
      const x = ((i * 439 + y * (wet ? -.2 : .06) + 1920) % 1920) + (snow ? Math.sin(t * 2 + i) * 12 : 0);
      return wet ? <path key={i} d={`M${x} ${y}l-10 36`} stroke={P.weather.rain} strokeWidth="3" opacity=".46"/> :
        <circle key={i} cx={x} cy={y} r={2 + i % 4} fill={C.white} opacity=".75"/>;
    })}
    {set.weather === 'storm' && t % 6 > 4.8 && t % 6 < 4.94 && <rect width="1920" height="1080" fill={C.white} opacity=".3"/>}
  </g></SnowContext.Provider>;
}
