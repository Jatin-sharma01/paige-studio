import {C, EXTERIOR_PALETTE as P} from './theme';

const row = (n: number) => Array.from({length:n}, (_,i) => i);
const stone = P.facade;
export function CapitolArchitecture() {
  return <g stroke={C.ink} strokeWidth="4" strokeLinejoin="round">
    <path d="M0 760L650 670H1300L1920 850V1080H0Z" fill={P.land.lawn[0]} stroke="none"/>
    <path d="M480 1080L795 677H1170L1540 1080Z" fill={stone[0]} stroke="none"/>
    {row(8).map(i=><path key={i} d={`M${780-i*37} ${710+i*43}H${1190+i*43}`} stroke={stone[1]} strokeWidth="3"/>)}
    <path d="M130 641V401L620 343 1530 386 1720 468V727L1270 673 600 671Z" fill={stone[1]}/>
    <path d="M130 401L620 343 620 671 130 641Z" fill={stone[0]}/>
    <path d="M620 343L1530 386V697L620 671Z" fill={stone[3]}/>
    <path d="M1530 386L1720 468V727L1530 697Z" fill={stone[1]}/>
    {row(9).map(i=><g key={i} transform={`translate(${180+i*151} ${i<3?430-i*12:411+i*4})`}>
      <path d="M0 0h39v61H0Z" fill={stone[2]}/>
      <path d="M-7 -8h53M18 0v61M0 28h39" fill="none" stroke={stone[0]} strokeWidth="5"/>
      <path d="M0 99h39v61H0Z" fill={stone[2]}/>
      <path d="M-7 91h53M18 99v61M0 127h39" fill="none" stroke={stone[0]} strokeWidth="5"/>
    </g>)}
    <path d="M658 407V322H742V254Q755 128 945 90Q1138 141 1140 254V322H1228V407Z" fill={stone[0]}/>
    <path d="M945 90Q1058 132 1080 254H1140Q1124 140 945 90Z" fill={stone[1]} stroke="none"/>
    <path d="M739 254H1141M742 278H1140M724 322H1159" fill="none" strokeWidth="9"/>
    {row(7).map(i=><path key={i} d={`M${778+i*54} 252Q${805+i*43} 146 945 90M${778+i*54} 285v33`} fill="none" stroke={stone[1]} strokeWidth="6"/>)}
    <path d="M906 93V42H975V93M896 42L940 12 985 42Z" fill={stone[3]}/>
    <path d="M648 437L937 322 1255 448Z" fill={stone[0]}/>
    <path d="M683 437L936 350 1216 447Z" fill={stone[1]} stroke="none"/>
    <path d="M697 463H1205V649H697Z" fill={stone[2]}/>
    {row(7).map(i=><g key={i} transform={`translate(${711+i*77} 456)`}>
      <path d="M0 0h32v188H0Z" fill={stone[3]}/>
      <path d="M23 0v188" stroke={stone[1]} strokeWidth="8"/>
      <path d="M-8 0h48M-8 188h48" stroke={stone[0]} strokeWidth="12"/>
    </g>)}
    {row(5).map(i=><path key={i} d={`M${676-i*16} ${655+i*17}H${1240+i*20}v15H${676-i*16}Z`} fill={i%2?stone[0]:stone[1]}/>)}
    <path d="M0 852L461 754 604 789 303 1080H0ZM1550 812L1920 885V1080H1800Z" fill={P.land.lawn[1]} stroke="none"/>
    {row(5).map(i=><g key={i} transform={`translate(${55+i*105} ${744-i*12})`}>
      <path d="M0 65V-60M-8 15l-40 -40m48 12l33 -35" fill="none" stroke={stone[1]} strokeWidth="12"/>
      <path d="M-65 -35Q-100 -87 -51 -106Q-42 -166 10 -138Q79 -148 68 -93Q110 -52 55 -26Q9 4 -65 -35Z" fill={P.land.lawn[1]}/>
      <path d="M-64 -75Q-84 -113 -40 -116Q-26 -148 10 -128Q55 -137 60 -96" fill={P.land.lawn[0]} stroke="none"/>
    </g>)}
  </g>;
}

export function HarborArchitecture({t}: {t:number}) {
  return <g stroke={C.ink} strokeWidth="4" strokeLinejoin="round">
    <path d="M0 630H1920V1080H0Z" fill={P.land.water[0]} stroke="none"/>
    {row(15).map(i=><path key={i} d={`M${(i*193+t*16)%1920} ${680+i%5*32}h${40+i*5}`} stroke={P.land.water[2]} strokeWidth="5"/>)}
    <path d="M390 548L1650 520 1530 702Q1020 804 570 690Z" fill={P.sky.night[0]}/>
    <path d="M416 580L1619 555 1579 606 455 628Z" fill={P.sky.dusk[1]} stroke="none"/>
    <path d="M1235 515V290H1435L1491 519Z" fill={stone[0]}/>
    <path d="M1215 300H1456V350H1215Z" fill={stone[3]}/>
    {row(6).map(i=><rect key={i} x={1230+i*35} y="315" width="23" height="21" fill={P.land.water[1]}/>)}
    <path d="M1310 290V193H1340V290M1325 209h120M1375 209v52" fill="none" strokeWidth="9"/>
    {row(12).map(i=><g key={i} transform={`translate(${510+i%6*116} ${i<6?442:360})`}>
      <path d="M0 0h110v78H0Z" fill={[P.sky.dusk[1],P.land.water[1],P.land.field[1]][i%3]}/>
      {row(6).map(j=><path key={j} d={`M${12+j*17} 6v65`} stroke={stone[0]} opacity=".3" strokeWidth="3"/>)}
    </g>)}
    <path d="M200 670V190H245V670M715 564V190H750V564M177 190H1110V232H177Z" fill={P.land.field[1]}/>
    <path d="M220 220L732 550M732 220L220 610M245 190L610 60H860L1110 190M610 60L740 190 860 60M300 190L610 60" fill="none" stroke={P.land.field[1]} strokeWidth="14"/>
    <path d={`M1000 230v${140+Math.sin(t)*25}m-55 0h110v54H945Z`} fill={P.sky.dusk[1]} strokeWidth="5"/>
    <path d="M0 744L950 844 1920 737V1080H0Z" fill={stone[1]}/>
    <path d="M0 744L950 844 1920 737V768L950 879 0 777Z" fill={stone[0]}/>
    {row(9).map(i=><path key={i} d={`M${i*250} 1080L${720+i*51} 865`} stroke={stone[2]} opacity=".4"/>)}
    <path d="M0 970L1920 991M0 1040L1920 1053" stroke={stone[2]} opacity=".4"/>
    {row(6).map(i=><g key={i} transform={`translate(${70+i*347} ${785+(i<3?i*30:(5-i)*22)})`}>
      <ellipse cy="12" rx="44" ry="13" fill={C.ink} opacity=".2" stroke="none"/>
      <path d="M-13 0v-44h27V0M-26 -41h53" fill="none" stroke={P.sky.night[0]} strokeWidth="16"/>
    </g>)}
  </g>;
}

export function MansionArchitecture({t, snow = false}: {t:number; snow?: boolean}) {
  return <g stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round">
    <path d="M0 686H1920V1080H0Z" fill={snow ? P.town.snow : P.land.lawn[0]} stroke="none"/>
    <path d="M0 900Q690 634 1920 775V866Q720 716 0 1080Z" fill={snow ? P.town.snowShade : stone[0]} stroke="none"/>
    <path d="M0 928Q690 658 1920 799" stroke={stone[3]} strokeWidth="9" fill="none"/>
    <path d="M280 683L1290 631 1695 751 825 832Z" fill={snow ? P.town.snowShade : P.land.lawn[1]} opacity=".65" stroke="none"/>
    <path d="M206 634V420L440 365 1570 401 1744 459V676L1500 625 440 658Z" fill={stone[1]}/>
    <path d="M206 420L440 365V658L206 634Z" fill={stone[0]}/>
    <path d="M440 365L1570 401V676L440 658Z" fill={stone[3]}/>
    <path d="M1570 401L1744 459V676L1570 676Z" fill={stone[1]}/>
    <path d="M180 415L441 347 1590 384 1772 453 1744 470 1570 420 439 383 206 440Z" fill={stone[0]}/>
    <path d="M454 348V304L1558 341V382M454 320L1558 357" fill={stone[3]}/>
    {row(30).map(i=><path key={i} d={`M${470+i*36} ${309+i*1.2}v32`} stroke={stone[1]} strokeWidth="7"/>)}
    <path d="M545 303V247H598V307M1376 334V274H1429V337" fill={stone[0]}/>
    <path d="M535 247H608M1366 274H1439" strokeWidth="8"/>
    {row(11).map(i=><g key={i} transform={`translate(${479+i*95} ${420+i*3})`}>
      <path d="M-6 -12h62l-31 -15Z" fill={stone[0]}/>
      <rect width="48" height="70" fill={P.land.water[1]}/>
      <path d="M0 0h48v13H0Z" fill={P.sky.night[0]} opacity=".4" stroke="none"/>
      <path d="M24 0v70M0 35h48M-6 74h60" stroke={stone[0]} strokeWidth="5" fill="none"/>
      <rect y="118" width="48" height="70" fill={P.land.water[1]}/>
      <path d="M24 118v70M0 153h48M-6 192h60" stroke={stone[0]} strokeWidth="5" fill="none"/>
    </g>)}
    <path d="M690 664V427L926 331 1195 439V684Z" fill={stone[1]}/>
    <path d="M685 435L928 321 1210 446 1198 466 687 452Z" fill={stone[3]}/>
    <path d="M731 425L930 346 1149 436Z" fill={stone[0]}/>
    <path d="M789 661V517Q928 425 1085 529V674Z" fill={P.sky.night[0]}/>
    <path d="M875 666V547Q927 480 983 553V670Z" fill={P.land.water[1]}/>
    <path d="M927 516V669M884 559H976M888 600H980" stroke={stone[0]} fill="none"/>
    {row(6).map(i=><g key={i} transform={`translate(${708+i*91} ${454+i*2})`}>
      <path d="M0 0h31l-3 211H3Z" fill={stone[3]}/>
      <path d="M23 2v205" stroke={stone[0]} strokeWidth="8"/>
      <path d="M-7 0h45M-7 211h45" stroke={stone[3]} strokeWidth="12"/>
    </g>)}
    {row(5).map(i=><path key={i} d={`M${682-i*14} ${681+i*12}L${1225+i*15} ${695+i*12}v12L${682-i*14} ${693+i*12}Z`} fill={i%2?stone[0]:stone[3]}/>)}
    <path d="M947 324V171" stroke={stone[2]} strokeWidth="6"/>
    <circle cx="947" cy="171" r="7" fill={stone[0]}/>
    <path d="M196 658Q306 622 440 665M1245 691Q1480 642 1737 706" stroke={P.land.lawn[1]} strokeWidth="44" fill="none"/>
    {row(15).map(i=><g key={i} transform={`translate(${1250+i*33} ${686+Math.sin(i)*9})`}>
      <path d="M0 12v-16" stroke={P.land.lawn[1]} strokeWidth="3"/>
      <circle cy="-7" r="7" fill={i%2?P.sky.dusk[0]:P.sky.day[2]} stroke="none"/>
    </g>)}
    <g transform="translate(174 730)">
      <ellipse cx="15" cy="192" rx="112" ry="27" fill={snow ? P.town.snowShade : P.land.lawn[1]} stroke="none"/>
      <path d="M-14 171V-88M-35 171h42M-26 -88h54L15 -174 -26 -88ZM-26 -88v65h54v-65M-26 -23L0 0 28 -23" fill={P.sky.night[0]} strokeWidth="6"/>
      <path d="M-16 -80H17v46H-16Z" fill={P.sky.day[2]} opacity=".8"/>
      <path d="M0 -80v46" strokeWidth="4"/>
    </g>
    <g transform="translate(1650 772)">
      <ellipse cy="75" rx="142" ry="23" fill={snow ? P.town.snowShade : P.land.lawn[1]} stroke="none"/>
      <path d="M-105 0H118V36H-105ZM-105 -65H118V-18H-105Z" fill={P.land.field[1]}/>
      <path d="M-105 -43H118M-105 18H118" stroke={stone[0]} opacity=".5"/>
      <path d="M-85 -18V78M92 -18V78M-122 0v-28h38m223 28v-28h-38" fill="none" stroke={P.sky.night[0]} strokeWidth="9"/>
    </g>
    <g transform={`translate(1810 615) rotate(${Math.sin(t*1.5)*1.1})`}>
      <path d="M-10 235L0 -150 35 -120 25 230Z" fill={P.land.field[1]}/>
      <path d="M0 25l-70 -74m89 40l65 -103" fill="none" stroke={P.land.field[1]} strokeWidth="25"/>
      <path d="M-129 -57Q-185 -123 -104 -160Q-139 -240 -45 -238Q9 -311 64 -241Q175 -254 158 -163Q220 -95 141 -47Q59 10 -10 -42Q-80 2 -129 -57Z" fill={snow ? P.town.snowShade : P.land.lawn[1]}/>
      <path d="M-129 -98Q-151 -150 -92 -162Q-121 -224 -45 -222Q7 -281 59 -226Q130 -239 137 -176Q75 -193 45 -145Q-28 -173 -58 -106Z" fill={P.land.lawn[0]} stroke="none"/>
    </g>
    <path d="M0 1029Q152 963 297 1009L390 1080H0ZM1620 1080Q1760 1001 1920 1016V1080Z" fill={snow ? P.town.snow : P.land.lawn[1]} stroke="none"/>
    {row(13).map(i=><g key={i} transform={`translate(${i*27-15} ${1045+Math.sin(i)*19})`}>
      <path d="M0 35Q-7 0 6 -26M0 25l-15 -19M1 10l18 -15" fill="none" stroke={P.land.lawn[0]} strokeWidth="5"/>
      <circle cx="6" cy="-26" r="8" fill={P.sky.dusk[0]} stroke="none"/>
    </g>)}
  </g>;
}

export function CourthouseArchitecture({snow = false}: {snow?: boolean}) {
  return <g stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round">
    <path d="M0 680H1920V1080H0Z" fill={snow ? P.town.snow : stone[0]} stroke="none"/>
    <path d="M0 1080L760 744M390 1080L870 744M1000 1080L1040 744M1680 1080L1220 744M0 924H1920M0 1020H1920" fill="none" stroke={stone[1]} strokeWidth="3"/>
    <path d="M340 740L1680 650 1920 905 930 976Z" fill={snow ? P.town.snowShade : stone[1]} opacity=".65" stroke="none"/>
    <path d="M70 656V239L451 195 1666 263 1840 367V754L1666 705 451 716Z" fill={stone[1]}/>
    <path d="M70 239L451 195V716L70 656Z" fill={stone[0]}/>
    <path d="M451 195L1666 263V705L451 716Z" fill={stone[3]}/>
    {row(10).map(i=><path key={i} d={`M75 ${279+i*37}L451 ${236+i*44}L1660 ${301+i*39}`} stroke={stone[1]} opacity=".4" fill="none"/>)}
    <path d="M48 239L451 170 1690 241 1860 345V373L1666 286 451 222 70 264Z" fill={stone[0]}/>
    {row(9).map(i=><g key={i} transform={`translate(${491+i*126} ${309+i*5})`}>
      <path d="M0 117V29Q29 -12 58 29V117Z" fill={stone[2]}/>
      <path d="M-9 121V26Q29 -30 67 26V121M29 7V117M0 57H58" fill="none" stroke={stone[0]} strokeWidth="8"/>
      <path d="M0 168h58v101H0Z" fill={stone[2]}/>
      <path d="M29 168v101M0 216H58M-9 273h76" fill="none" stroke={stone[0]} strokeWidth="7"/>
    </g>)}
    <path d="M437 354L938 116 1525 361 1487 399 446 381Z" fill={stone[0]}/>
    <path d="M518 346L941 151 1424 354Z" fill={stone[3]}/>
    <path d="M640 331L942 190 1300 339Z" fill={stone[1]} stroke="none"/>
    <g transform="translate(945 266)">
      <circle cy="-39" r="12" fill={stone[0]} stroke="none"/>
      <path d="M0 -23V57M-78 0H78M-61 0l-27 54h54ZM61 0L34 54h54ZM-32 61H32" fill="none" stroke={stone[0]} strokeWidth="9"/>
    </g>
    <path d="M488 405H1459V679H488Z" fill={stone[2]}/>
    <path d="M791 679V493Q970 394 1132 493V679Z" fill={P.sky.night[0]}/>
    <path d="M842 679V514Q969 441 1081 514V679Z" fill={P.land.field[1]}/>
    <path d="M963 479V679M852 537H1071M852 609H1071M939 576v29m47 -29v29" fill="none" stroke={stone[0]} strokeWidth="5"/>
    {row(8).map(i=><g key={i} transform={`translate(${514+i*128} 400)`}>
      <path d="M0 0h44l-6 275H6Z" fill={stone[3]}/>
      <path d="M29 4v267" stroke={stone[0]} strokeWidth="11"/>
      <path d="M12 12v245M20 12v245" stroke={stone[1]} opacity=".45" strokeWidth="2"/>
      <path d="M-11 0h66M-8 12h60M-8 273h60M-16 285h76" stroke={stone[0]} strokeWidth="12"/>
    </g>)}
    {row(9).map(i=><path key={i} d={`M${443-i*23} ${696+i*16}H${1503+i*22}v16H${443-i*23}Z`} fill={i%2?stone[0]:stone[3]}/>)}
    <path d="M262 841L430 679H481L322 849ZM1450 681H1500L1710 841H1650Z" fill={stone[1]}/>
    <path d="M255 803L437 638M1468 642L1722 809M322 744v66M387 686v60M1546 693v53M1627 747v55" fill="none" stroke={stone[2]} strokeWidth="9"/>
    <g transform="translate(193 725)">
      <path d="M-50 90V-39H50V90ZM-60 -39H60V-61H-60Z" fill={stone[1]}/>
      <path d="M-44 -61Q-59 -129 -16 -154L-3 -214 23 -212 38 -146Q66 -115 44 -61Z" fill={stone[0]}/>
      <circle cx="10" cy="-230" r="21" fill={stone[0]}/>
      <path d="M-20 -145l-37 72m82 -74l36 58M-8 -189l-9 124M19 -189L31 -65" fill="none" stroke={stone[1]} strokeWidth="6"/>
    </g>
    <g transform="translate(1780 770)">
      <path d="M-50 50V-70H50V50ZM-63 -70H63V-92H-63Z" fill={stone[1]}/>
      <path d="M-55 -92Q-115 -165 -65 -188Q-59 -241 -5 -207Q51 -258 70 -207Q132 -166 55 -92Z" fill={P.land.lawn[1]}/>
      <path d="M-65 -173Q-61 -218 -13 -193Q40 -227 62 -196" fill="none" stroke={P.land.lawn[0]} strokeWidth="18"/>
    </g>
    <g transform="translate(45 967)">
      <ellipse cx="10" cy="65" rx="95" ry="18" fill={stone[1]} stroke="none"/>
      <path d="M-47 -75H66V50H-47ZM-58 -91H76v19H-58Z" fill={stone[2]}/>
      <path d="M-32 -54H51v39H-32Z" fill={P.sky.night[0]}/>
      <path d="M-32 0H51M-32 16H51M-32 32H51" stroke={stone[1]} strokeWidth="5"/>
    </g>
    <path d="M1730 1080V962H1920M1730 987H1920M1784 987V1080M1852 987V1080M1730 963L1780 923H1920" fill="none" stroke={stone[2]} strokeWidth="12"/>
  </g>;
}

export function ParliamentArchitecture({t}: {t:number}) {
  return <g stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round">
    <path d="M0 648H1920V1080H0Z" fill={P.land.water[1]} stroke="none"/>
    <path d="M286 646V387L1403 303 1679 421V656L1403 587Z" fill={stone[1]}/>
    <path d="M286 387L1403 303V587L286 646Z" fill={stone[0]}/>
    <path d="M267 386L1403 263 1696 402 1679 429 1403 330 286 411Z" fill={P.sky.night[0]}/>
    {row(14).map(i=><g key={i} transform={`translate(${340+i*75} ${423-i*5})`}>
      <path d="M0 146V24L20 0 40 24V146Z" fill={P.sky.night[0]}/>
      <path d="M-6 150V22L20 -14 46 22V150M20 0V146M0 68H40" fill="none" stroke={stone[3]} strokeWidth="5"/>
      <path d="M-13 172h64" stroke={stone[2]} strokeWidth="7"/>
    </g>)}
    {row(15).map(i=><path key={i} d={`M${310+i*76} ${389-i*5.7}v-57l12 -24 12 24v55`} fill={stone[0]}/>)}
    <path d="M1386 302V166H1555V371L1386 330Z" fill={stone[1]}/>
    <path d="M1371 165L1470 58 1570 165Z" fill={P.sky.night[0]}/>
    <path d="M1413 222h27v63h-27Zm74 0h27v83h-27Z" fill={P.sky.night[0]}/>
    <path d="M1390 298l165 62" stroke={stone[3]} strokeWidth="8"/>
    <path d="M92 666V231L294 187 430 251V646L294 679Z" fill={stone[1]}/>
    <path d="M92 231L294 187V679L92 666Z" fill={stone[0]}/>
    <path d="M78 233L294 178 447 246V271L294 214 92 257Z" fill={stone[3]}/>
    <path d="M103 213V138L289 97 414 152V231L294 180Z" fill={stone[1]}/>
    <path d="M103 138L289 97V180L103 213Z" fill={stone[0]}/>
    <path d="M84 143L277 5 435 154 414 170 289 121 103 163Z" fill={P.sky.night[0]}/>
    <path d="M277 5L435 154 289 121Z" fill={stone[2]} stroke="none"/>
    <ellipse cx="190" cy="319" rx="68" ry="75" fill={stone[3]} strokeWidth="8"/>
    <ellipse cx="359" cy="325" rx="42" ry="69" fill={stone[0]} strokeWidth="7"/>
    {row(12).map(i=>{
      const a=i*Math.PI/6;
      return <path key={i} d={`M${190+Math.sin(a)*51} ${319-Math.cos(a)*58}l${Math.sin(a)*8} ${-Math.cos(a)*9}`} stroke={stone[2]} strokeWidth="5"/>;
    })}
    <path d="M190 269v50l31 18M359 282v43l20 14" fill="none" stroke={C.ink} strokeWidth="6" strokeLinecap="round"/>
    {row(3).map(i=><path key={i} d={`M${133+i*49} 440v155m-13 -150l13 -17 13 17`} fill="none" stroke={P.sky.night[0]} strokeWidth="14"/>)}
    <path d="M101 410L294 383 425 425M101 621L294 631 425 603" fill="none" stroke={stone[3]} strokeWidth="10"/>
    <path d="M0 673L1400 591 1920 702V758L1400 646 0 739Z" fill={stone[2]}/>
    <path d="M0 667L1400 585 1920 693V712L1400 611 0 695Z" fill={stone[0]}/>
    {row(25).map(i=><path key={i} d={`M${i*77} ${i<19?674-i*4:602+(i-18)*15}v23`} stroke={stone[1]} strokeWidth="8"/>)}
    {row(21).map(i=><path key={i} d={`M${(i*137+t*17)%1920} ${752+i%5*27}h${42+i%4*23}`} stroke={P.land.water[2]} strokeWidth="4" opacity=".5"/>)}
    <g transform={`translate(${1080+t*11} 756)`}>
      <path d="M-130 0H162L115 52H-90Z" fill={P.sky.night[0]}/>
      <path d="M-66 0V-44H91V0Z" fill={stone[3]}/>
      <path d="M-53 -33h28v23h-28Zm43 0h28v23h-28Zm43 0h28v23H33Z" fill={P.land.water[1]}/>
      <path d="M-139 56h270m-125 16h187" stroke={P.land.water[2]} fill="none" strokeWidth="4"/>
    </g>
    <path d="M0 876L1920 839V1080H0Z" fill={stone[0]}/>
    <path d="M0 879L1920 842M0 911L1920 874" stroke={stone[1]} strokeWidth="10"/>
    {row(13).map(i=><path key={i} d={`M${i*174-100} 1080L${650+i*85} 900`} fill="none" stroke={stone[1]} strokeWidth="3"/>)}
    <path d="M0 985H1920" stroke={stone[1]} strokeWidth="3"/>
    {row(13).map(i=><g key={i} transform={`translate(${i*167} ${875-i*3.2})`}>
      <path d="M0 0V-92M-7 -92H7" stroke={P.sky.night[0]} strokeWidth="8"/>
      <circle cy="-100" r="6" fill={P.land.field[1]}/>
    </g>)}
    <path d="M0 804L1920 767M0 833L1920 796" stroke={P.sky.night[0]} strokeWidth="7"/>
    <g transform="translate(110 989)">
      <ellipse cy="48" rx="99" ry="20" fill={stone[1]} stroke="none"/>
      <path d="M-13 38V-346M-40 38h80M-13 -246l-38 -35V-335H25v54l-38 35Z" fill={P.sky.night[0]}/>
      <path d="M-43 -325H17v37H-43Z" fill={P.sky.day[2]}/>
      <path d="M-13 -330v47" stroke={P.sky.night[0]} strokeWidth="6"/>
      <path d="M-60 -335L-13 -376 35 -335Z" fill={P.sky.night[0]}/>
    </g>
    <g transform="translate(1750 991)">
      <ellipse cy="57" rx="133" ry="22" fill={stone[1]} stroke="none"/>
      <path d="M-109 -52H110v47H-109ZM-115 10H118v26H-115Z" fill={P.land.field[1]}/>
      <path d="M-109 -29H110M-115 23H118" stroke={stone[0]} opacity=".4"/>
      <path d="M-91 -6v65M95 -6v65M-126 12v-30h33m142 30v-30h-33" fill="none" stroke={P.sky.night[0]} strokeWidth="9"/>
    </g>
  </g>;
}
