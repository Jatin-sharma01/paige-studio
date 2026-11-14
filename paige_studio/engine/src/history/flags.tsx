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
  // Spain. Ratio 2:3; stripes red 1 : yellow 2 : red 1 (Constitution 1978); Royal Decree 441/1981 colours red #AD1519, yellow #FABD00. [VERIFY] coat of arms (2/5 of the hoist) not drawn. Source: https://en.wikipedia.org/wiki/Flag_of_Spain
  ES: {name:'Spain', ratio:'3:2', status:'verify', width:150, source:'https://en.wikipedia.org/wiki/Flag_of_Spain', art: () => <>
    <rect width="150" height="100" fill="#ad1519"/><rect y="25" width="150" height="50" fill="#fabd00"/>
  </>},
  // Brazil. Ratio 10:7 (20 x 14 modules, Law 5,700 of 1971): rhombus vertices 1.7 modules from the frame, disc radius 3.5. Colours (government files) #009440, #FFCB00, #302681. [VERIFY] white band with motto and the 27 stars not drawn. Source: https://en.wikipedia.org/wiki/Flag_of_Brazil
  BR: {name:'Brazil', ratio:'10:7', status:'verify', width:1000/7, source:'https://en.wikipedia.org/wiki/Flag_of_Brazil', art: () => <>
    <rect width={1000/7} height="100" fill="#009440"/>
    <polygon fill="#ffcb00" points={`${170/14},50 ${500/7},${170/14} ${1000/7-170/14},50 ${500/7},${100-170/14}`}/>
    <circle cx={500/7} cy="50" r={350/14} fill="#302681"/>
  </>},
  // Argentina. Ratio 5:8 (IRAM 7679, 2002), three equal bands, sky blue #74ACDF (CIE L*a*b* 67.27, -6.88, -32.23; hex is a conversion). [VERIFY] Sun of May not drawn. Source: https://en.wikipedia.org/wiki/Flag_of_Argentina
  AR: {name:'Argentina', ratio:'8:5', status:'verify', width:160, source:'https://en.wikipedia.org/wiki/Flag_of_Argentina', art: () => bands(160,['#74acdf','#fff','#74acdf'])},
  // Canada. Ratio 2:1, red-white-red 1:2:1 (Canadian Heritage, Pantone 032 C, #EF3340; the page also lists #FF0000 for the Federal Identity Program). [VERIFY] 11-point maple leaf not drawn; no construction in the page read. Source: https://web.archive.org/web/20081220170248/http://www.pch.gc.ca/pgm/ceem-cced/symbl/df11-eng.cfm
  CA: {name:'Canada', ratio:'2:1', status:'verify', width:200, source:'https://web.archive.org/web/20081220170248/http://www.pch.gc.ca/pgm/ceem-cced/symbl/df11-eng.cfm', art: () => <>
    <rect width="200" height="100" fill="#ef3340"/><rect x="50" width="100" height="100" fill="#fff"/>
  </>},
  // Saudi Arabia. Ratio 2:3; green Pantone 3425 C, RGB 0/84/48 #005430 (Ministry of Culture guideline). [VERIFY] white Thuluth shahada and sword not drawn. Source: https://cms.saudiflag.sa/uploads/Saudi_flag_ENGLISH_2023_617441c5ce.pdf
  SA: {name:'Saudi Arabia', ratio:'3:2', status:'verify', width:150, source:'https://cms.saudiflag.sa/uploads/Saudi_flag_ENGLISH_2023_617441c5ce.pdf', art: () => <rect width="150" height="100" fill="#005430"/>},
  // Egypt (design in use since 4 Oct 1984). Ratio 2:3, equal bands red PMS 186 #C8102E, white, black (IOC London 2012 manual). [VERIFY] Eagle of Saladin has no dimensions in the page read; not drawn. Source: https://en.wikipedia.org/wiki/Flag_of_Egypt
  EG: {name:'Egypt', ratio:'3:2', status:'verify', width:150, source:'https://en.wikipedia.org/wiki/Flag_of_Egypt', art: () => bands(150,['#c8102e','#fff','#000'])},
  // [VERIFY] plain grey below: the page read has no official colour values, or no drawable construction, so no design is guessed.
  // Denmark. Ratio 28:37, cross 1/7 of the hoist (1748 regulation); red Pantone 186 C is not official (Dansk Standard, citation needed). Source: https://www.retsinformation.dk/Forms/R0710.aspx?id=59171
  DK: {name:'Denmark', ratio:'37:28', status:'verify', width:3700/28, source:'https://www.retsinformation.dk/Forms/R0710.aspx?id=59171', art: () => grey('DK',3700/28)},
  // Norway. Ratio 8:11; the 1898 law names colours only (deep red, dark blue). Source: https://lovdata.no/dokument/NL/lov/1898-12-10-1
  NO: {name:'Norway', ratio:'11:8', status:'verify', width:137.5, source:'https://lovdata.no/dokument/NL/lov/1898-12-10-1', art: () => grey('NO',137.5)},
  // Italy. Ratio 2:3, three vertical bands of equal size, green at the hoist (Constitution art. 12). Colours per the decree of the President of the Council of Ministers of 14 April 2006 (Gazzetta Ufficiale 174, 28 July 2006, art. 31): green Pantone 17-6153 TCX #008C45, white 11-0601 TCX #F4F5F0, red 18-1662 TCX #CD212A. Source: https://en.wikipedia.org/wiki/Flag_of_Italy (Pantone pages https://www.pantone.com/connect/17-6153-TCX)
  IT: {name:'Italy', ratio:'3:2', status:'ok', width:150, source:'https://en.wikipedia.org/wiki/Flag_of_Italy', art: () => bands(150,['#008c45','#f4f5f0','#cd212a'],true)},
  // Belgium. State flag ratio 13:15 (official protocol guide); no official colour values found. Source: https://en.wikipedia.org/wiki/Flag_of_Belgium
  BE: {name:'Belgium', ratio:'15:13', status:'verify', width:1500/13, source:'https://en.wikipedia.org/wiki/Flag_of_Belgium', art: () => grey('BE',1500/13)},
  // Austria. Three equal horizontal stripes red-white-red (Federal Constitution art. 8a(1)). Ratio 2:3 is common practice, not fixed in law for the land flag. Red Pantone 186 C #C8102E (Ministry of Defence decree of 14 May 2018; hex is the conversion used on the page). Sources: https://www.ris.bka.gv.at/Dokument.wxe?Abfrage=Bundesnormen&Dokumentnummer=NOR40045733 and https://www.bundesheer.at/abzeichen/pdf/flaggenordnung.pdf
  AT: {name:'Austria', ratio:'3:2', status:'ok', width:150, source:'https://www.ris.bka.gv.at/Dokument.wxe?Abfrage=Bundesnormen&Dokumentnummer=NOR40045733', art: () => bands(150,['#c8102e','#fff','#c8102e'])},
  // Turkey. Ratio 2:3. Red #E30A17 (RGB 227-10-23 from the Turkish Wikipedia table; the issuing body is not named and official sites use a lighter red online). [VERIFY] crescent and star not drawn: the construction table in the pages read is ambiguous about which edge the crescent centre is measured from. Source: https://tr.wikipedia.org/wiki/T%C3%BCrk_bayra%C4%9F%C4%B1
  TR: {name:'Turkey', ratio:'3:2', status:'verify', width:150, source:'https://tr.wikipedia.org/wiki/T%C3%BCrk_bayra%C4%9F%C4%B1', art: () => <rect width="150" height="100" fill="#e30a17"/>},
  // Israel. Ratio 8:11 (flag 160 x 220 cm, Provisional Council proclamation); two dark sky-blue stripes 25 cm broad, 15 cm from top and bottom. Blue Pantone 286 C #0038B8 (listed on the page, issuer not named). [VERIFY] the Star of David is not drawn: the law fixes only its 5.5 cm band width, not its size. Source: http://www.mfa.gov.il/MFA/History/Modern%20History/Israel%20at%2050/The%20Flag%20and%20the%20Emblem and https://en.wikipedia.org/wiki/Flag_of_Israel
  IL: {name:'Israel', ratio:'11:8', status:'verify', width:137.5, source:'https://en.wikipedia.org/wiki/Flag_of_Israel', art: () => <>
    <rect width="137.5" height="100" fill="#fff"/>
    <rect y="9.375" width="137.5" height="15.625" fill="#0038b8"/><rect y="75" width="137.5" height="15.625" fill="#0038b8"/>
  </>},
  // Iran. Ratio 4:7; emblem built per ISIRI 1 plus 22 Kufic Takbir marks; no colour values. Source: https://www.isiri.org/portal/files/std/1.pdf
  IR: {name:'Iran', ratio:'7:4', status:'verify', width:175, source:'https://www.isiri.org/portal/files/std/1.pdf', art: () => grey('IR',175)},
  // Mexico. Ratio 4:7, equal stripes, arms 3/4 of the white stripe (national symbols law); shades not officially ruled. Source: https://www.diputados.gob.mx/LeyesBiblio/pdf/LEBHN.pdf
  MX: {name:'Mexico', ratio:'7:4', status:'verify', width:175, source:'https://www.diputados.gob.mx/LeyesBiblio/pdf/LEBHN.pdf', art: () => grey('MX',175)},
  // South Africa. Ratio 2:3, Y band 1/5 with 1/15 edging (Constitution Schedule 1); the listed colour values are not governmental. Source: https://www.gov.za/documents/constitution-republic-south-africa-1996-schedule-1-national-flag
  ZA: {name:'South Africa', ratio:'3:2', status:'verify', width:150, source:'https://www.gov.za/documents/constitution-republic-south-africa-1996-schedule-1-national-flag', art: () => grey('ZA',150)},
  // Nigeria. Ratio 1:2; no stripe widths, colour values only from a third-party site. Source: https://en.wikipedia.org/wiki/Flag_of_Nigeria
  NG: {name:'Nigeria', ratio:'2:1', status:'verify', width:200, source:'https://en.wikipedia.org/wiki/Flag_of_Nigeria', art: () => grey('NG',200)},
  // South Korea. Ratio 2:3; taegeuk diameter half the hoist, law colours (Munsell/CIE), but swirl direction and trigram positions are not in the page read. Source: https://www.law.go.kr/lsInfoP.do?lsiSeq=163282
  KR: {name:'South Korea', ratio:'3:2', status:'verify', width:150, source:'https://www.law.go.kr/lsInfoP.do?lsiSeq=163282', art: () => grey('KR',150)},
  // Australia. Ratio 2:1 (Flags Act 1953, Schedule 1; widths are fractions of the hoist = 100). Union Jack in the upper hoist quarter. Commonwealth Star: 7 points, centre on the canton middle line 1/4 up from the bottom, outer diameter 3/10, inner 4/9 of outer. Southern Cross, centres from the fly centre (150,50): Alpha 1/6 up from bottom; Beta 1/4 left, 1/16 above centre; Gamma 1/6 down from top; Delta 2/9 right, 1/16+1/15 above centre; Epsilon (5 points, diameter 1/12) 1/10 right, 1/24 below centre; others 7 points, diameter 1/7, inner 4/9 of outer (4/9 for Epsilon assumed). Star orientation (one point up) is not stated in what I read. Colours: blue Pantone 280 C RGB 0-27-105 #001B69 (Style Manual via Wikipedia; the Act gives no shades). Sources: https://www.legislation.gov.au/C1954A00001/2008-07-04/2008-07-04/text/original/epub/OEBPS/document_1/document_1.html and https://en.wikipedia.org/wiki/Flag_of_Australia
  AU: {name:'Australia', ratio:'2:1', status:'ok', width:200, source:'https://www.legislation.gov.au/C1954A00001/2008-07-04/2008-07-04/text/original/epub/OEBPS/document_1/document_1.html', art: () => <>
    <rect width="200" height="100" fill="#001b69"/>
    <g transform="scale(.5)">{unionJack(200)}</g>
    <polygon fill="#fff" points={starN(50,75,15,7)}/>
    {([[150,100*5/6,100/14,7],[125,43.75,100/14,7],[150,100/6,100/14,7],[150+200/9,50-100/16-100/15,100/14,7],[160,50+100/24,100/24,5]] as const).map(([x,y,r,n],i) => <polygon key={i} fill="#fff" points={starN(x,y,r,n)}/>)}
  </>},
  // New Zealand. Ratio 2:1; Pantone 186 C / 280 C only (no RGB), star geometry has an unclear angle. Source: https://mch.govt.nz/nz-identity-heritage/flags/description-and-dimensions
  NZ: {name:'New Zealand', ratio:'2:1', status:'verify', width:200, source:'https://mch.govt.nz/nz-identity-heritage/flags/description-and-dimensions', art: () => grey('NZ',200)},
  // Venezuela (2006 design). Ratio 2:3; no stripe widths or colours in the page read. Source: https://comunidad.vlex.com/pantin/lbandera.html
  VE: {name:'Venezuela', ratio:'3:2', status:'verify', width:150, source:'https://comunidad.vlex.com/pantin/lbandera.html', art: () => grey('VE',150)},
  // Soviet Union, design in use 19 Aug 1955 to 26 Dec 1991 (original 30 Dec 1922). Ratio 1:2; emblem geometry from the 1955 statute but no colour values. Source: https://pravo.levonevsky.org/baza/soviet/sssr6212.htm
  SU: {name:'Soviet Union (1955-1991)', ratio:'2:1', status:'verify', width:200, source:'https://pravo.levonevsky.org/baza/soviet/sssr6212.htm', art: () => grey('SU',200)},
  // Greece. Ratio 2:3, nine equal stripes (Law 851/1978); canton and cross widths not given, law names no blue shade. Source: https://en.wikipedia.org/wiki/Flag_of_Greece
  GR: {name:'Greece', ratio:'3:2', status:'verify', width:150, source:'https://en.wikipedia.org/wiki/Flag_of_Greece', art: () => grey('GR',150)},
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
