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

type Design = {name: string; ratio: string; status: 'ok' | 'verify'; width: number; source: string; art: () => ReactNode};

// A flag whose emblem or colours are not verified: a neutral grey field with the country code (no guessed design).
function grey(code: string, width: number) {
  return <>
    <rect width={width} height="100" fill="#8c8c8c"/>
    <text x={width / 2} y="62" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="34" fill="#f2f2f2">{code}</text>
  </>;
}

// Draws children clipped to the flag rectangle (diagonals that overrun the edge).
function clipped(width: number, children: ReactNode) {
  return <svg x="0" y="0" width={width} height="100" viewBox={`0 0 ${width} 100`} overflow="hidden">{children}</svg>;
}

function star5(x: number, y: number, radius: number, turn = 0) {
  return Array.from({length: 10}, (_, i) => {
    const angle = i * Math.PI / 5 - Math.PI / 2 + turn;
    const r = radius * (i % 2 ? 0.381966 : 1);
    return `${x + r * Math.cos(angle)},${y + r * Math.sin(angle)}`;
  }).join(' ');
}

// Star with n points whose inner points sit at `ratio` of the outer radius, one point up (used for Australia).
function starN(x: number, y: number, radius: number, n: number, ratio = 4 / 9) {
  return Array.from({length: 2 * n}, (_, i) => {
    const angle = i * Math.PI / n - Math.PI / 2;
    const r = radius * (i % 2 ? ratio : 1);
    return `${x + r * Math.cos(angle)},${y + r * Math.sin(angle)}`;
  }).join(' ');
}

// Union Flag: St George 1/5 with 1/15 white fimbriation, white saltire 1/5, red saltire 1/15 offset 1/30 (counterchanged).
function unionJack(w = 500 / 3) {
  const len = Math.hypot(w, 100), s = 100 / 30;
  const half = (x1: number, y1: number, x2: number, y2: number, nx: number, ny: number) =>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#c8102e" strokeWidth={100 / 15} transform={`translate(${nx * s / len} ${ny * s / len})`}/>;
  return clipped(w, <>
    <rect width={w} height="100" fill="#012169"/>
    <path d={`M0 0L${w} 100M${w} 0L0 100`} stroke="#fff" strokeWidth="20"/>
    {half(0, 0, w / 2, 50, -100, w)}{half(w / 2, 50, w, 0, -100, -w)}{half(0, 100, w / 2, 50, 100, w)}{half(w / 2, 50, w, 100, 100, -w)}
    <path d={`M${w / 2} 0V100M0 50H${w}`} stroke="#fff" strokeWidth={100 / 3}/>
    <path d={`M${w / 2} 0V100M0 50H${w}`} stroke="#c8102e" strokeWidth="20"/>
  </>);
}

// South Africa (150 x 100). Y arms run corner to flag centre (75,50) then horizontally to the fly; widths perpendicular to the arm.
function zaFlag() {
  const c = 75, L = Math.hypot(c, 50), d = [c / L, 50 / L], n = [-50 / L, c / L], T = 60;
  // Point on the offset line s (toward the hoist side) of the upper arm at parameter t, and where it crosses y=50.
  const at = (s: number, t: number) => [-T * d[0] + s * n[0] + (t + T) * d[0], -T * d[1] + s * n[1] + (t + T) * d[1]];
  const cross = (s: number) => { const p0 = at(s, 0); const t = (50 - p0[1]) / d[1]; return at(s, t); };
  const up = (s: number) => [at(s, -T), cross(s)];
  const pts = (a: number[][]) => a.map(p => p.join(',')).join(' ');
  const mirror = (a: number[][]) => a.map(([x, y]) => [x, 100 - y]);
  const [g0a, g1a] = up(10), [g0b, g1b] = up(100 / 6);
  const gold = [g0a, g1a, g1b, g0b];
  const black = [g0b, g1b, mirror([g0b])[0]];
  const start = [-T * d[0], -T * d[1]];
  const arm = (y: number, sign: number) => `M${start[0]} ${y + sign * start[1]}L${c} 50L150 50`;
  return clipped(150, <>
    <rect width="150" height="50" fill="#e03c31"/><rect y="50" width="150" height="50" fill="#001489"/>
    <path d={`${arm(0, 1)}M${start[0]} ${100 - start[1]}L${c} 50`} fill="none" stroke="#fff" strokeWidth={100 / 3} strokeLinejoin="miter"/>
    <polygon fill="#ffb81c" points={pts(gold)}/><polygon fill="#ffb81c" points={pts(mirror(gold))}/>
    <path d={`${arm(0, 1)}M${start[0]} ${100 - start[1]}L${c} 50`} fill="none" stroke="#007749" strokeWidth="20" strokeLinejoin="miter"/>
    <polygon fill="#000" points={pts(black)}/>
  </>);
}

export const FLAGS = {
  // Executive Order 10834, Part I and attachment.
  US: {name:'United States', ratio:'19:10', status:'ok', width:190, source:'https://www.archives.gov/federal-register/codification/executive-order/10834.html', art: () => <>
    {bands(190, Array.from({length:13}, (_, i) => i % 2 ? '#fff' : '#b31942'))}
    <rect width="76" height={700/13} fill="#0a3161"/>
    {Array.from({length:9}, (_, row) => Array.from({length:row % 2 ? 5 : 6}, (_, col) =>
      <polygon key={`${row}:${col}`} points={star((col * 2 + 1 + row % 2) * 6.33, (row+1)*5.38, 3.08)} fill="#fff"/>))}
  </>},
  // Bundestag briefing WD 3-084/17, citing the federal flag order.
  DE: {name:'Germany', ratio:'5:3', status:'ok', width:500/3, source:'https://www.bundestag.de/resource/blob/514802/221fe0df20b767bdbcffe0252da69bd2/WD-3-084-17-pdf-data.pdf', art: () => bands(500/3,['#000','#d00','#ffce00'])},
  // Poland, 2025 consolidated state symbols act, annex 3.
  PL: {name:'Poland', ratio:'8:5', status:'ok', width:160, source:'https://dziennikustaw.gov.pl/D2025000029901.pdf', art: () => bands(160,['#fff','#dc143c'])},
  // Ireland, Department of the Taoiseach national flag guidance.
  IE: {name:'Ireland', ratio:'2:1', status:'ok', width:200, source:'https://www.gov.ie/en/department-of-the-taoiseach/publications/the-national-flag/', art: () => bands(200,['#169b62','#fff','#ff883e'],true)},
  // Japan, official diagram implementing the 1999 National Flag and Anthem Act.
  JP: {name:'Japan', ratio:'3:2', status:'ok', width:150, source:'https://www.japan.go.jp/japan/flagandanthem/index.html', art: () => <><rect width="150" height="100" fill="#fff"/><circle cx="75" cy="50" r="30" fill="#bc002d"/></>},
  // Ukraine, Verkhovna Rada resolution 2067-XII.
  UA: {name:'Ukraine', ratio:'3:2', status:'ok', width:150, source:'https://zakon.rada.gov.ua/laws/show/2067-12?lang=en', art: () => bands(150,['#0057b7','#ffd700'])},
  // EU emblem construction and colours, Regulation 821/2014 annex II.
  EU: {name:'European Union', ratio:'3:2', status:'ok', width:150, source:'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A32014R0821', art: () => <>
    <rect width="150" height="100" fill="#039"/>
    {Array.from({length:12}, (_, i) => {
      const angle = i * Math.PI / 6;
      return <polygon key={i} fill="#fc0" points={star(75 + Math.sin(angle)*100/3, 50 - Math.cos(angle)*100/3, 100/18)}/>;
    })}
  </>},
  // ---- Added from looked-up specifications (report: codex/review/reports/flags_report.md). Height is always 100. ----
  // United Kingdom (Union Flag). Ratio 3:5. Colours approved by the Garter King of Arms: blue Pantone 280 C #012169, red Pantone 186 C #C8102E. Construction 1/5, 1/15, 1/30 as in unionJack(). Source: https://en.wikipedia.org/wiki/Flag_of_the_United_Kingdom
  GB: {name:'United Kingdom', ratio:'5:3', status:'ok', width:500/3, source:'https://en.wikipedia.org/wiki/Flag_of_the_United_Kingdom', art: unionJack},
  // France. Ratio 2:3, equal vertical stripes. Government colours: blue Pantone 072 C #000091, red Pantone 485 C #E1000F (default since July 2020; the 1974-2020 variant was #0055A4 / #EF4135). Source: https://en.wikipedia.org/wiki/Flag_of_France
  FR: {name:'France', ratio:'3:2', status:'ok', width:150, source:'https://en.wikipedia.org/wiki/Flag_of_France', art: () => bands(150,['#000091','#fff','#e1000f'],true)},
  // Netherlands. Ratio 2:3, three equal bands. NEN colours of November 1958: red #AD1D25 (RAL 2002), blue #1E4785 (RAL 5013). Source: https://en.wikipedia.org/wiki/Flag_of_the_Netherlands
  NL: {name:'Netherlands', ratio:'3:2', status:'ok', width:150, source:'https://en.wikipedia.org/wiki/Flag_of_the_Netherlands', art: () => bands(150,['#ad1d25','#fff','#1e4785'])},
  // Sweden. Ratio 5:8; cross 5:2:9 horizontal, 4:2:4 vertical. Regulation SFS 1983:826 (NCS 4055-R95B / 0580-Y10R), sRGB of the NCS #005583 / #FFC200. Source: https://www.riksdagen.se/sv/dokument-lagar/dokument/svensk-forfattningssamling/forordning-1983826-med-riktlinjer-for_sfs-1983-826
  SE: {name:'Sweden', ratio:'8:5', status:'ok', width:160, source:'https://www.riksdagen.se/sv/dokument-lagar/dokument/svensk-forfattningssamling/forordning-1983826-med-riktlinjer-for_sfs-1983-826', art: () => <>
    <rect width="160" height="100" fill="#005583"/>
    <rect x="50" width="20" height="100" fill="#ffc200"/><rect y="40" width="160" height="20" fill="#ffc200"/>
  </>},
  // Finland. Ratio 11:18 by law; cross 5:3:10 horizontal, 4:3:4 vertical. Government Decision 827/1993: blue Pantone 294 C, approximated #18447E. Source: https://www.finlex.fi/fi/lainsaadanto/saadoskokoelma/1993/827
  FI: {name:'Finland', ratio:'18:11', status:'ok', width:1800/11, source:'https://www.finlex.fi/fi/lainsaadanto/saadoskokoelma/1993/827', art: () => <>
    <rect width={1800/11} height="100" fill="#fff"/>
    <rect x={500/11} width={300/11} height="100" fill="#18447e"/><rect y={400/11} width={1800/11} height={300/11} fill="#18447e"/>
  </>},
  // Switzerland. Ratio 1:1; 32-unit flag, cross arms 7 x 6 units, margin 6 (SR 232.21, 2017). Law colour "pure red" (#FF0000, Pantone 485 C). Source: https://www.admin.ch/opc/en/classified-compilation/20091656/index.html
  CH: {name:'Switzerland', ratio:'1:1', status:'ok', width:100, source:'https://www.admin.ch/opc/en/classified-compilation/20091656/index.html', art: () => <>
    <rect width="100" height="100" fill="#f00"/>
    <rect x="40.625" y="18.75" width="18.75" height="62.5" fill="#fff"/><rect x="18.75" y="40.625" width="62.5" height="18.75" fill="#fff"/>
  </>},
  // China. Ratio 2:3; GB 12982-2004: 30 x 20 units, large star centre (5,5) circle diameter 6, small stars (10,2) (12,4) (12,7) (10,9) diameter 2, a point turned to the large star. Colours: sRGB of the NPC standard images, red #EE1C25, yellow #FFFF00. Source: https://en.wikipedia.org/wiki/Flag_of_China
  CN: {name:'China', ratio:'3:2', status:'ok', width:150, source:'https://en.wikipedia.org/wiki/Flag_of_China', art: () => <>
    <rect width="150" height="100" fill="#ee1c25"/>
    <polygon fill="#ffff00" points={star5(25,25,15)}/>
    {[[50,10],[60,20],[60,35],[50,45]].map(([x,y],i) => <polygon key={i} fill="#ffff00" points={star5(x,y,5,Math.atan2(25-x,-(25-y)))}/>)}
  </>},
  // India. Ratio 3:2, three equal bands (Flag Code, IS 1). Saffron Pantone 165 C #FF671F, green Pantone 2258 C #046A38, navy Pantone 2735 C #06038D (RGB approximations). Chakra 24 spokes, 1295 mm on a 4200 mm hoist (IS 1 size 1); rim and spokes simplified to plain lines. Source: https://en.wikipedia.org/wiki/Flag_of_India
  IN: {name:'India', ratio:'3:2', status:'ok', width:150, source:'https://en.wikipedia.org/wiki/Flag_of_India', art: () => <>
    {bands(150,['#ff671f','#fff','#046a38'])}
    <circle cx="75" cy="50" r="15.4" fill="none" stroke="#06038d" strokeWidth="1.3"/>
    {Array.from({length:24},(_,i) => <line key={i} x1="75" y1="50" x2={75+15.4*Math.cos(i*Math.PI/12)} y2={50+15.4*Math.sin(i*Math.PI/12)} stroke="#06038d" strokeWidth=".5"/>)}
    <circle cx="75" cy="50" r="2.2" fill="#06038d"/>
  </>},
  // Russia. Ratio 2:3, three equal bands (Federal Constitutional Law 1-FKZ of 2000 names colours only). Government procurement shades: blue Pantone 286 C #0032A0, red Pantone 485 C #DA291C. Source: https://en.wikipedia.org/wiki/Flag_of_Russia (law http://pravo.gov.ru/proxy/ips/?docbody=&nd=102068960)
  RU: {name:'Russia', ratio:'3:2', status:'ok', width:150, source:'https://en.wikipedia.org/wiki/Flag_of_Russia', art: () => bands(150,['#fff','#0032a0','#da291c'])},
  // Cuba. Ratio 2:1; five equal stripes (3 blue, 2 white), red equilateral triangle on the hoist, white star diameter 1/3 of the hoist at the triangle centre (decree of 1906). Colours (nacion.cult.cu): blue #002590, red #CC0D0D. Source: https://en.wikipedia.org/wiki/Flag_of_Cuba
  CU: {name:'Cuba', ratio:'2:1', status:'ok', width:200, source:'https://en.wikipedia.org/wiki/Flag_of_Cuba', art: () => <>
    {bands(200,['#002590','#fff','#002590','#fff','#002590'])}
    <polygon points="0,0 0,100 86.603,50" fill="#cc0d0d"/>
    <polygon fill="#fff" points={star5(28.868,50,50/3)}/>
  </>},
  // Spain. Ratio 2:3 (Reglamento de banderas); stripes red 1 : yellow 2 : red 1 ("la amarilla de doble anchura que cada una de las rojas", Real Decreto 441/1981 preamble, https://www.boe.es/eli/es/rd/1981/02/27/441/con). The decree fixes colours in CIELAB: rojo bandera H 35.0 C 70.0 L 37.0, amarillo gualda H 85.0 C 95.0 L 80.0 (tolerance 5); converted to sRGB (D65) by me: #AD1519 and #FABD00 (the same values the earlier pass took from Wikipedia). [VERIFY] the coat of arms is not drawn (Real Decreto 2964/1981: height 2/5 of the flag width, centred on the yellow stripe, from a search summary; no drawable construction of the arms was read). Source: https://www.boe.es/eli/es/rd/1981/02/27/441/con
  ES: {name:'Spain', ratio:'3:2', status:'verify', width:150, source:'https://www.boe.es/eli/es/rd/1981/02/27/441/con', art: () => <>
    <rect width="150" height="100" fill="#ad1519"/><rect y="25" width="150" height="50" fill="#fabd00"/>
  </>},
  // Brazil. Ratio 10:7 (20 x 14 modules, Law 5,700 of 1971 art. 5, text at https://www.legisweb.com.br/legislacao/?id=81069): rhombus vertices 1.7 modules from the frame, blue disc radius 3.5; white band radii 8 and 8.5 (width 0.5) about a centre 2 modules to the left of point C of Annex 2, letters 0.33 high, five star sizes 0.30 to 0.10 diameter. Colours (government files) #009440, #FFCB00, #302681. [VERIFY] the white band, its motto and the 27 stars are not drawn: the band's arc direction cannot be told from the article text (Annex 2 drawing not readable as text), and the star positions are in the annex drawing. Source: https://en.wikipedia.org/wiki/Flag_of_Brazil
  BR: {name:'Brazil', ratio:'10:7', status:'verify', width:1000/7, source:'https://en.wikipedia.org/wiki/Flag_of_Brazil', art: () => <>
    <rect width={1000/7} height="100" fill="#009440"/>
    <polygon fill="#ffcb00" points={`${170/14},50 ${500/7},${170/14} ${1000/7-170/14},50 ${500/7},${100-170/14}`}/>
    <circle cx={500/7} cy="50" r={350/14} fill="#302681"/>
  </>},
  // Argentina. Ratio 5:8 (IRAM, Decree 1650/2010), three equal bands, sky blue RGB 117-170-219 = #75AADB, yellow #FCBF49, brown #843511 (Decree 1650/2010 values as listed at https://www.crwflags.com/fotw/flags/ar.html). The Sun of May face is drawn as a plain disc: face diameter 1/3 of the white stripe (IRAM spec on that page); the rays' outer diameter is 5/6 of the stripe. [VERIFY] the rays are not drawn: the page gives no ray count or whether they are straight or wavy; the face features are not drawn. Source: https://www.crwflags.com/fotw/flags/ar.html
  AR: {name:'Argentina', ratio:'8:5', status:'verify', width:160, source:'https://www.crwflags.com/fotw/flags/ar.html', art: () => <>
    {bands(160,['#75aadb','#fff','#75aadb'])}
    <circle cx="80" cy="50" r={100/18} fill="#fcbf49" stroke="#843511" strokeWidth=".6"/>
  </>},
  // Canada. Ratio 2:1 and a white square the width of the flag (64 x 32 units), 11-point leaf centred (Canadian Heritage, https://www.canada.ca/en/canadian-heritage/services/flag-canada-description.html: no colour values, defers to CAN/CGSB-98.1-2023; no leaf dimensions). Red settled as Pantone 032 C #EF3340 (the Heritage page of the earlier pass, archived pch.gc.ca, which could not be re-opened this pass; FOTW https://www.crwflags.com/fotw/flags/ca_fact.html lists Wikipedia citing Heritage: PMS 032 print, PMS 485 / RGB #FF0000 for screens under the Federal Identity Program, other manuals differ). [VERIFY] the maple leaf is not drawn: no official construction is published (canada.ca and FOTW give none). Source: https://www.canada.ca/en/canadian-heritage/services/flag-canada-description.html
  CA: {name:'Canada', ratio:'2:1', status:'verify', width:200, source:'https://www.canada.ca/en/canadian-heritage/services/flag-canada-description.html', art: () => <>
    <rect width="200" height="100" fill="#ef3340"/><rect x="50" width="100" height="100" fill="#fff"/>
  </>},
  // Saudi Arabia. Ratio 2:3; green Pantone 3425 C, RGB 0/84/48 #005430 (Ministry of Culture guideline). [VERIFY] white Thuluth shahada and sword not drawn. Source: https://cms.saudiflag.sa/uploads/Saudi_flag_ENGLISH_2023_617441c5ce.pdf
  SA: {name:'Saudi Arabia', ratio:'3:2', status:'verify', width:150, source:'https://cms.saudiflag.sa/uploads/Saudi_flag_ENGLISH_2023_617441c5ce.pdf', art: () => <rect width="150" height="100" fill="#005430"/>},
  // Egypt (design in use since 4 Oct 1984). Ratio 2:3 is the drawn image ratio only: FOTW (https://www.crwflags.com/fotw/flags/eg.html) says there are no official dimensions. Equal bands red Pantone 186 C, white, black; RGB red 200-16-46 = #C8102E (Album des Pavillons 2023), also PMS 186 in the London 2012 manual. [VERIFY] the Eagle of Saladin is not drawn: its size is only a 17/20-of-the-white-stripe estimate from one photo and no construction exists. Source: https://www.crwflags.com/fotw/flags/eg.html
  EG: {name:'Egypt', ratio:'3:2', status:'verify', width:150, source:'https://www.crwflags.com/fotw/flags/eg.html', art: () => bands(150,['#c8102e','#fff','#000'])},
  // [VERIFY] plain grey below: no drawable specification (or no colour values) was found on any page opened; sources tried are named in each comment.
  // Denmark. Ratio 28:37 (hoist 28, fly 37); cross 4 of 28 units = 1/7 of the hoist (1748 regulation, https://www.retsinformation.dk/Forms/R0710.aspx?id=59171). Unit construction on FOTW (https://www.crwflags.com/fotw/flags/dk.html, after John Ayer): horizontal 12:4:21, vertical 12:4:12. Red Pantone 186 C, RGB 200-16-46 = #C8102E (Album des Pavillons 2023 as listed on that page; there is no official definition of the red). Source: https://www.crwflags.com/fotw/flags/dk.html
  DK: {name:'Denmark', ratio:'37:28', status:'ok', width:3700/28, source:'https://www.crwflags.com/fotw/flags/dk.html', art: () => <>
    <rect width={3700/28} height="100" fill="#c8102e"/>
    <rect x={1200/28} width={400/28} height="100" fill="#fff"/><rect y={1200/28} width={3700/28} height={400/28} fill="#fff"/>
  </>},
  // Norway. Ratio 16:22 (8:11); unit construction 6:1:2:1:12 horizontal, 6:1:2:1:6 vertical (Yngvar Lundh on FOTW https://www.crwflags.com/fotw/flags/no.html; English Wikipedia agrees). The 1898 law (https://lovdata.no/dokument/NL/lov/1898-12-10-1) names colours only (deep red, dark blue). Colours Pantone 200 / 281, web #BA0C2F / #00205B, as used in the Flags and anthems manual London 2012 p. 79 and by the Nordic Council, per the colour section of https://en.wikipedia.org/wiki/Flag_of_Norway (the government's Pantone 032 U / 281 U is disputed there, not used). Source: https://www.crwflags.com/fotw/flags/no.html
  NO: {name:'Norway', ratio:'11:8', status:'ok', width:137.5, source:'https://www.crwflags.com/fotw/flags/no.html', art: () => <>
    <rect width="137.5" height="100" fill="#ba0c2f"/>
    <rect x="37.5" width="25" height="100" fill="#fff"/><rect y="37.5" width="137.5" height="25" fill="#fff"/>
    <rect x="43.75" width="12.5" height="100" fill="#00205b"/><rect y="43.75" width="137.5" height="12.5" fill="#00205b"/>
  </>},
  // Italy. Ratio 2:3, three vertical bands of equal size, green at the hoist (Constitution art. 12). Colours per the decree of the President of the Council of Ministers of 14 April 2006 (Gazzetta Ufficiale 174, 28 July 2006, art. 31): green Pantone 17-6153 TCX #008C45, white 11-0601 TCX #F4F5F0, red 18-1662 TCX #CD212A. Source: https://en.wikipedia.org/wiki/Flag_of_Italy (Pantone pages https://www.pantone.com/connect/17-6153-TCX)
  IT: {name:'Italy', ratio:'3:2', status:'ok', width:150, source:'https://en.wikipedia.org/wiki/Flag_of_Italy', art: () => bands(150,['#008c45','#f4f5f0','#cd212a'],true)},
  // Belgium. State flag ratio 13:15 (Official Guide to Belgian Protocol, quoted at https://www.crwflags.com/fotw/flags/be.html); three equal vertical bands, each one third of the width, black at the hoist (https://en.wikipedia.org/wiki/Flag_of_Belgium; 1831 decree). Colours per the Official Guide as listed on FOTW: red Pantone 032, yellow Pantone 115, black; RGB from the Wikipedia table cited there: #EF3340, #FDDA24, #000000 (Album des Pavillons 2023 lists other RGB). Source: https://www.crwflags.com/fotw/flags/be.html
  BE: {name:'Belgium', ratio:'15:13', status:'ok', width:1500/13, source:'https://www.crwflags.com/fotw/flags/be.html', art: () => bands(1500/13,['#000','#fdda24','#ef3340'],true)},
  // Austria. Three equal horizontal stripes red-white-red (Federal Constitution art. 8a(1)). Ratio 2:3 is common practice, not fixed in law for the land flag. Red Pantone 186 C #C8102E (Ministry of Defence decree of 14 May 2018; hex is the conversion used on the page). Sources: https://www.ris.bka.gv.at/Dokument.wxe?Abfrage=Bundesnormen&Dokumentnummer=NOR40045733 and https://www.bundesheer.at/abzeichen/pdf/flaggenordnung.pdf
  AT: {name:'Austria', ratio:'3:2', status:'ok', width:150, source:'https://www.ris.bka.gv.at/Dokument.wxe?Abfrage=Bundesnormen&Dokumentnummer=NOR40045733', art: () => bands(150,['#c8102e','#fff','#c8102e'])},
  // Turkey. Ratio 2:3. Red #E30A17 (Turkish Wikipedia table; the issuing body is not named; the 1985 regulation gives colorimetric coordinates only, per https://www.crwflags.com/fotw/flags/tr.html). Construction read on that page and English Wikipedia: outer crescent circle diameter 1/2 of the width, inner circle diameter 2/5, centres 1/16 apart, star circle diameter 1/4, white hem 1/30 at the hoist. [VERIFY] crescent and star not drawn: the crescent centre is 1/2 'to the seam of the white band' (English Wikipedia) but 'half the width from the hoist edge' on FOTW, so the reference edge differs between pages, and no page states the star's orientation. Source: https://www.crwflags.com/fotw/flags/tr.html
  TR: {name:'Turkey', ratio:'3:2', status:'verify', width:150, source:'https://www.crwflags.com/fotw/flags/tr.html', art: () => <rect width="150" height="100" fill="#e30a17"/>},
  // Israel. Ratio 8:11: flag 160 x 220 cm, two dark sky-blue stripes 25 cm broad, 15 cm from top and bottom, star made of six stripes 5.5 cm broad forming two equilateral triangles centred between the stripes (Provisional Council proclamation, quoted at https://www.crwflags.com/fotw/flags/il_law.html). Blue Pantone 286 C #0038B8 (listed earlier on https://en.wikipedia.org/wiki/Flag_of_Israel; the proclamation says only 'dark sky-blue'). [VERIFY] the Star of David is not drawn: the proclamation gives only the 5.5 cm band width, not the star's size. Source: https://www.crwflags.com/fotw/flags/il_law.html
  IL: {name:'Israel', ratio:'11:8', status:'verify', width:137.5, source:'https://www.crwflags.com/fotw/flags/il_law.html', art: () => <>
    <rect width="137.5" height="100" fill="#fff"/>
    <rect y="9.375" width="137.5" height="15.625" fill="#0038b8"/><rect y="75" width="137.5" height="15.625" fill="#0038b8"/>
  </>},
  // Iran. Ratio 4:7 is the FOTW image ratio only (an embassy reported 3:5); no band widths given. Colours differ by source (Album des Pavillons 2023 RGB 0-149-48 / 225-0-15, Wikipedia #239F40 / #DA0000, Flag Color Codes) and no governmental value was found; emblem is four crescents and a sword and 22 Takbir (11 + 11) with no readable construction. Tried: https://www.crwflags.com/fotw/flags/ir.html, https://www.isiri.org/portal/files/std/1.pdf. Source: https://www.crwflags.com/fotw/flags/ir.html
  IR: {name:'Iran', ratio:'7:4', status:'verify', width:175, source:'https://www.crwflags.com/fotw/flags/ir.html', art: () => grey('IR',175)},
  // Mexico. Ratio 4:7 and three equal vertical stripes green-white-red, arms diameter 3/4 of the white stripe (1984 Act art. 3, quoted at https://www.crwflags.com/fotw/flags/mx.html). The Act fixes no shades; colours here are the Secretaria de Gobernacion values of March 2001 listed on that page: green Pantone 3425 C RGB 0-107-71 (#006B47), red Pantone 186 C RGB 206-17-38 (#CE1126). [VERIFY] the national arms are not drawn (no drawable construction was read). Source: https://www.crwflags.com/fotw/flags/mx.html
  MX: {name:'Mexico', ratio:'7:4', status:'verify', width:175, source:'https://www.crwflags.com/fotw/flags/mx.html', art: () => bands(175,['#006b47','#fff','#ce1126'],true)},
  // South Africa. Constitution Schedule 1 (https://www.gov.za/documents/constitution-republic-south-africa-1996-schedule-1-national-flag): ratio 3:2; green Y band 1/5 of the width; its centre lines start in the top and bottom hoist corners, converge in the centre of the flag and run horizontally to the middle of the free edge; edged white above and below and gold towards the hoist, each edging 1/15; black triangle at the hoist; upper band chilli red, lower blue, each 1/3 of the width. Arm widths are taken perpendicular to the arm (the Schedule does not say). Colours: gov.za national flag page lists CKS 42c/401c/701c/724c/750c/762c with Pantone approximations 3415 c, 1235 c, 179 c, reflex blue c; RGB are the Flag Color Codes conversions listed on https://www.crwflags.com/fotw/flags/za.html (#007749, #FFB81C, #E03C31, #001489). Source: https://www.gov.za/documents/constitution-republic-south-africa-1996-schedule-1-national-flag
  ZA: {name:'South Africa', ratio:'3:2', status:'ok', width:150, source:'https://www.gov.za/documents/constitution-republic-south-africa-1996-schedule-1-national-flag', art: () => zaFlag()},
  // Nigeria. Ratio 1:2 and "divided vertically into three equal parts", white centre, green outer (flag law text quoted at https://www.crwflags.com/fotw/flags/ng.html). The law names the green only by British Standard 2660 / British Colour Council references; Pantone 348 C in Album des Pavillons 1998 and 2000 per FOTW. Drawn #008000 is the RGB Wikipedia gives (an approximation; other sites list #1B7339, no statutory RGB). Source: https://www.crwflags.com/fotw/flags/ng.html
  NG: {name:'Nigeria', ratio:'2:1', status:'ok', width:200, source:'https://www.crwflags.com/fotw/flags/ng.html', art: () => bands(200,['#008000','#fff','#008000'],true)},
  // South Korea. Ratio 2:3; taegeuk diameter half the hoist, upper half red lower half blue, white field, trigram width = taegeuk radius, gap = half the radius; colours by CIE/Munsell (red Pantone 186 C, blue 294 C, https://en.wikipedia.org/wiki/Flag_of_South_Korea; https://www.crwflags.com/fotw/flags/kr.html). Still grey: corner assignment is stated only on Korean Wikipedia (geon upper left, gon lower right, gam upper right, ri lower left), but bar length, bar width and gap are not stated in any page opened (opm.go.kr lists unlabelled multipliers, mois.go.kr has the diagram as an image, the klri law link served an unrelated decree) and the swirl direction is stated nowhere in text. Source: https://www.law.go.kr/lsInfoP.do?lsiSeq=163282
  KR: {name:'South Korea', ratio:'3:2', status:'verify', width:150, source:'https://www.law.go.kr/lsInfoP.do?lsiSeq=163282', art: () => grey('KR',150)},
  // Australia. Ratio 2:1 (Flags Act 1953, Schedule 1; widths are fractions of the hoist = 100). Union Jack in the upper hoist quarter. Commonwealth Star: 7 points, centre on the canton middle line 1/4 up from the bottom, outer diameter 3/10, inner 4/9 of outer. Southern Cross, centres from the fly centre (150,50): Alpha 1/6 up from bottom; Beta 1/4 left, 1/16 above centre; Gamma 1/6 down from top; Delta 2/9 right, 1/16+1/15 above centre; Epsilon (5 points, diameter 1/12) 1/10 right, 1/24 below centre; others 7 points, diameter 1/7, inner 4/9 of outer (4/9 for Epsilon assumed). Star orientation (one point up) is not stated in what I read. Colours: blue Pantone 280 C RGB 0-27-105 #001B69 (Style Manual via Wikipedia; the Act gives no shades). Sources: https://www.legislation.gov.au/C1954A00001/2008-07-04/2008-07-04/text/original/epub/OEBPS/document_1/document_1.html and https://en.wikipedia.org/wiki/Flag_of_Australia
  AU: {name:'Australia', ratio:'2:1', status:'ok', width:200, source:'https://www.legislation.gov.au/C1954A00001/2008-07-04/2008-07-04/text/original/epub/OEBPS/document_1/document_1.html', art: () => <>
    <rect width="200" height="100" fill="#001b69"/>
    <g transform="scale(.5)">{unionJack(200)}</g>
    <polygon fill="#fff" points={starN(50,75,15,7)}/>
    {([[150,100*5/6,100/14,7],[125,43.75,100/14,7],[150,100/6,100/14,7],[150+200/9,50-100/16-100/15,100/14,7],[160,50+100/24,100/24,5]] as const).map(([x,y,r,n],i) => <polygon key={i} fill="#fff" points={starN(x,y,r,n)}/>)}
  </>},
  // New Zealand. Ratio 2:1. Union Jack in the upper hoist quarter. Southern Cross per the government construction rules quoted at https://www.crwflags.com/fotw/flags/nz.html (fractions of the hoist, 60/60 = 100 here): long limb on the vertical midway between the Jack and the fly edge, centres 36/60 apart, symmetric about mid-hoist; short limb meets it 12/60 below the top star at 82 degrees, rising to the fly; star centres 12/60 (fly-edge star) and 14/60 (Jack-side star) from that crossing; star diameters across the red points 5/60 fly-edge, 6/60 top, 6/60 Jack-side, 7/60 bottom; white border 1/120. Red Pantone 186 C #C8102E, blue Pantone 280 C #012169 (NZ government via FOTW; RGB from Flag Color Codes there). Assumed: regular five-point stars, one point up (the page does not say). Source: https://www.crwflags.com/fotw/flags/nz.html
  NZ: {name:'New Zealand', ratio:'2:1', status:'ok', width:200, source:'https://www.crwflags.com/fotw/flags/nz.html', art: () => <>
    <rect width="200" height="100" fill="#012169"/>
    <g transform="scale(.5)">{unionJack(200)}</g>
    {([[150,20,10],[150-70/3*Math.sin(82*Math.PI/180),40+70/3*Math.cos(82*Math.PI/180),10],[150+20*Math.sin(82*Math.PI/180),40-20*Math.cos(82*Math.PI/180),25/3],[150,80,35/3]] as const).map(([x,y,d],i) => <g key={i}>
      <polygon fill="#fff" stroke="#fff" strokeWidth={5/3} strokeLinejoin="miter" points={star5(x,y,d/2)}/>
      <polygon fill="#c8102e" points={star5(x,y,d/2)}/>
    </g>)}
  </>},
  // Venezuela (2006 design). Ratio 2:3 and three equal horizontal stripes yellow-blue-red (Asamblea Nacional art. 3 as quoted on https://www.crwflags.com/fotw/flags/ve.html). The 2006 law gives no shades; colours drawn are the Album des Pavillons 2023 RGB listed there: #FFCE00, #0035AD, #D21034 (not official). [VERIFY] the arc of eight stars (no dimensions: the page says no official construction chart exists) and the arms are not drawn. Source: https://www.crwflags.com/fotw/flags/ve.html
  VE: {name:'Venezuela', ratio:'3:2', status:'verify', width:150, source:'https://www.crwflags.com/fotw/flags/ve.html', art: () => bands(150,['#ffce00','#0035ad','#d21034'])},
  // Soviet Union, design in use 19 Aug 1955 to 26 Dec 1991 (original 30 Dec 1922). Ratio 1:2 (hoist 1, fly 2); hammer and sickle in a square of side 1/4 of the width, star in a circle of diameter 1/8 tangent to the square's top side, vertical axis 1/3 from the hoist, star centre 1/8 below the top edge (1955 statute as summarised on https://en.wikipedia.org/wiki/Flag_of_the_Soviet_Union and ru.wikipedia). Still grey: no page gives colour values for the red or the gold (FOTW https://www.crwflags.com/fotw/flags/su.html: 'medium, bright red'), and the hammer and sickle outlines have no construction beyond the square. The statute page itself (https://pravo.levonevsky.org/baza/soviet/sssr6212.htm) served a certificate error. Source: https://pravo.levonevsky.org/baza/soviet/sssr6212.htm
  SU: {name:'Soviet Union (1955-1991)', ratio:'2:1', status:'verify', width:200, source:'https://pravo.levonevsky.org/baza/soviet/sssr6212.htm', art: () => grey('SU',200)},
  // Greece. Law 851/1978 art. 1 (text at https://www.crwflags.com/fotw/flags/gr_law.html): ratio 2:3; nine equal stripes, five blue and four white, blue top and bottom; blue square canton at the hoist covering five stripes (three blue, two white), so its side is five stripe widths; white cross with arms as wide as a stripe reaching the canton sides. The law names no blue shade: Wikipedia (https://en.wikipedia.org/wiki/Flag_of_Greece) gives Pantone 280 C #014488 from a 2010 Greek coat-of-arms document, FOTW lists Pantone 286 C (Album des Pavillons); sources differ, #014488 used. Source: https://www.crwflags.com/fotw/flags/gr_law.html
  GR: {name:'Greece', ratio:'3:2', status:'ok', width:150, source:'https://www.crwflags.com/fotw/flags/gr_law.html', art: () => <>
    {bands(150, Array.from({length:9}, (_, i) => i % 2 ? '#fff' : '#014488'))}
    <rect width={500/9} height={500/9} fill="#014488"/>
    <rect x={200/9} width={100/9} height={500/9} fill="#fff"/><rect y={200/9} width={500/9} height={100/9} fill="#fff"/>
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
