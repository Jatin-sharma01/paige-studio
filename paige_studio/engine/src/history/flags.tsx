import type {ReactNode} from 'react';

function bands(width: number, colors: string[], vertical = false) {
  return colors.map((fill, i) => <rect key={i} fill={fill}
    x={vertical ? i * width / colors.length : 0} y={vertical ? 0 : i * 100 / colors.length}
    width={vertical ? width / colors.length : width} height={vertical ? 100 : 100 / colors.length}/>);
}

function star(x: number, y: number, radius: number) {
  return Array.from({length: 10}, (_, i) => {
    const angle = i * Math.PI / 5 - Math.PI / 2;
    const r = radius * (i % 2 ? 0.381966 : 1);
    return `${x + r * Math.cos(angle)},${y + r * Math.sin(angle)}`;
  }).join(' ');
}

type Design = {width: number; source: string; art: () => ReactNode};

export const FLAGS = {
  // Executive Order 10834, Part I and attachment.
  US: {width:190, source:'https://www.archives.gov/federal-register/codification/executive-order/10834.html', art: () => <>
    {bands(190, Array.from({length:13}, (_, i) => i % 2 ? '#fff' : '#b31942'))}
    <rect width="76" height={700/13} fill="#0a3161"/>
    {Array.from({length:9}, (_, row) => Array.from({length:row % 2 ? 5 : 6}, (_, col) =>
      <polygon key={`${row}:${col}`} points={star((col * 2 + 1 + row % 2) * 6.33, (row+1)*5.38, 3.08)} fill="#fff"/>))}
  </>},
  // Bundestag briefing WD 3-084/17, citing the federal flag order.
  DE: {width:500/3, source:'https://www.bundestag.de/resource/blob/514802/221fe0df20b767bdbcffe0252da69bd2/WD-3-084-17-pdf-data.pdf', art: () => bands(500/3,['#000','#d00','#ffce00'])},
  // Poland, 2025 consolidated state symbols act, annex 3.
  PL: {width:160, source:'https://dziennikustaw.gov.pl/D2025000029901.pdf', art: () => bands(160,['#fff','#dc143c'])},
  // Ireland, Department of the Taoiseach national flag guidance.
  IE: {width:200, source:'https://www.gov.ie/en/department-of-the-taoiseach/publications/the-national-flag/', art: () => bands(200,['#169b62','#fff','#ff883e'],true)},
  // Japan, official diagram implementing the 1999 National Flag and Anthem Act.
  JP: {width:150, source:'https://www.japan.go.jp/japan/flagandanthem/index.html', art: () => <><rect width="150" height="100" fill="#fff"/><circle cx="75" cy="50" r="30" fill="#bc002d"/></>},
  // Ukraine, Verkhovna Rada resolution 2067-XII.
  UA: {width:150, source:'https://zakon.rada.gov.ua/laws/show/2067-12?lang=en', art: () => bands(150,['#0057b7','#ffd700'])},
  // EU emblem construction and colours, Regulation 821/2014 annex II.
  EU: {width:150, source:'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A32014R0821', art: () => <>
    <rect width="150" height="100" fill="#039"/>
    {Array.from({length:12}, (_, i) => {
      const angle = i * Math.PI / 6;
      return <polygon key={i} fill="#fc0" points={star(75 + Math.sin(angle)*100/3, 50 - Math.cos(angle)*100/3, 100/18)}/>;
    })}
  </>},
} satisfies Record<string, Design>;

export type FlagName = keyof typeof FLAGS;
export type FlagMount = 'pole' | 'desk' | 'stick' | 'badge';

export function isFlag(name: unknown): name is FlagName {
  return typeof name === 'string' && Object.hasOwn(FLAGS, name);
}

export function Flag({name, mount = 'pole', t = 0}: {name: FlagName; mount?: FlagMount; t?: number}) {
  const {width, art} = FLAGS[name];
  const flag = art();
  const stripWidth = width / 24;
  const bottom = mount === 'pole' ? 320 : mount === 'desk' ? 164 : 153;
  return <g>
    {mount !== 'badge' && <>
      <path d={`M-3 -7h6v${bottom + 7}h-6Z`} fill="#766955" stroke="#28201c" strokeWidth="2"/>
      <circle cy="-8" r="6" fill="#dbb870"/>
      {mount === 'desk' && <ellipse cy={bottom} rx="29" ry="6" fill="#766955" stroke="#28201c" strokeWidth="2"/>}
    </>}
    {mount === 'badge' ? flag : Array.from({length:24}, (_, i) => {
      const x = i * stripWidth;
      const shift = (i / 23) * 9 * Math.sin(t * 4 - i * .36);
      return <svg key={i} x={x} y={shift} width={stripWidth + .45} height="100"
        viewBox={`${x} 0 ${stripWidth + .45} 100`} overflow="hidden">
        {flag}
      </svg>;
    })}
  </g>;
}
