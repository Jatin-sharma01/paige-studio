export const WEATHER = ['clear', 'overcast', 'rain', 'storm', 'snow', 'fog', 'dust'] as const;
export const TIMES = ['dawn', 'day', 'golden', 'dusk', 'night'] as const;
export const AMBIENT_MODES = ['auto', 'full', 'off'] as const;

type Site = {
  land: 'lawn' | 'street' | 'field' | 'water' | 'earth' | 'sand' | 'snow';
  silhouette: string;
  detail: string;
};

export const EXTERIORS = {
  capitol_dome: {land:'lawn', silhouette:'M260 680V510H670V425H758V346Q960 105 1162 346V425H1250V510H1660V680Z', detail:'M960 205V133M758 354H1162M670 430H1250M850 680V475H1070V680M260 610H670M1250 610H1660'},
  executive_mansion: {land:'lawn', silhouette:'M305 680V445H680L960 294 1240 445H1615V680Z', detail:'M680 445H1240M740 451V680M850 451V680M1070 451V680M1180 451V680M305 520H680M1240 520H1615'},
  courthouse_steps: {land:'street', silhouette:'M330 706V445L960 240 1590 445V706Z', detail:'M330 445H1590M450 460V706M630 460V706M810 460V706M1110 460V706M1290 460V706M1470 460V706M250 735H1670M170 765H1750'},
  palace: {land:'lawn', silhouette:'M215 690V325H420V490H664V365H780V275L960 155 1140 275V365H1256V490H1500V325H1705V690Z', detail:'M215 368H420M1500 368H1705M855 690V495Q960 369 1065 495V690M780 275H1140'},
  parliament_square: {land:'street', silhouette:'M105 650V510H325V411H595V495H1200V310H1290L1375 165 1460 310H1545V510H1815V650Z', detail:'M1200 360H1545M1245 600V487H1500V600M1420 406a47 47 0 1 1 -94 0a47 47 0 1 1 94 0m-47 -30v30l22 14'},
  financial_district: {land:'street', silhouette:'M0 695V190H290V415H490V302H665V695H1255V345H1440V240H1600V90H1920V695Z', detail:'M0 280H290M0 495H490M1600 180H1920M1440 445H1920M840 681h245l-31 -74l-56 -15l-31 -55l-43 51l-71 22Z'},
  skyline_day: {land:'water', silhouette:'M125 685V469H320V385H520V505H720V320H867V220H1035V330H1195V495H1395V360H1525V515H1775V685Z', detail:'M950 220V143M125 540H520M720 425H1195M1395 430H1525'},
  skyline_night: {land:'water', silhouette:'M105 686V513H265V400H410V530H615V325H780V475H936V255L1085 188V508H1310V373H1522V485H1738V686Z', detail:'M1085 188V106M615 389H780M936 322H1085M1310 444H1522'},
  suburb_street: {land:'street', silhouette:'M105 715V530L405 356 705 530V715ZM800 715V557L1025 411 1250 557V715ZM1345 715V483L1595 320 1845 483V715Z', detail:'M290 715V581H520V715M956 715V600H1094V715M1445 715V570H1745V715M130 530H680M1370 483H1820'},
  main_street_small_town: {land:'street', silhouette:'M90 700V455H410V360H730V492H940V426H1250V331H1570V465H1830V700Z', detail:'M90 553H1830M90 590H1830M410 455H730M1250 426H1570M530 700V605H640V700M1340 700V603H1480V700'},
  rust_belt_factory: {land:'street', silhouette:'M180 700V470L470 340V470L755 340V470H1020V255H1115V470H1240V188H1335V470H1690V700Z', detail:'M180 521H1690M810 700V574H1250V700M810 604H1250M810 635H1250M810 666H1250'},
  farm_field: {land:'field', silhouette:'M290 675V495L545 317 800 495V675ZM965 675V424Q1050 310 1135 424V675ZM1300 680V600H1475V561H1595V680Z', detail:'M360 675V510H730V675M360 510L730 675M730 510L360 675M965 477H1135M965 534H1135'},
  port_docks: {land:'water', silhouette:'M140 674H1030L937 752H264ZM360 666V432H495V666ZM561 666V463H701V666ZM1240 673V278H1322V673Z', detail:'M975 298H1590L1322 398M1520 298V474M1470 474h100M360 486H495M561 519H701M1240 345L1322 444L1240 543L1322 642'},
  airport_apron: {land:'street', silhouette:'M195 595L393 562 495 414H551L579 547 894 530 1092 352H1161L1075 530H1490Q1715 555 1590 617L1067 636 1230 742H1135L862 641H420Z', detail:'M1380 551L1500 566 1469 589H1380ZM557 630v53h71m740 -55v55h70m-230 29h252l-72 -89m-163 89v-78'},
  border_crossing: {land:'earth', silhouette:'M175 698V470H625V698ZM1255 698V475H1590V698ZM690 482H1180V519H690Z', detail:'M175 485L625 698M175 600L380 698M175 698L625 485M395 698L625 584M397 470V698M1255 561H1590M690 519V695M1180 519V695M805 635l436 -93'},
  embassy_gate: {land:'street', silhouette:'M135 690V390H560V490H1360V390H1785V690Z', detail:'M560 690V532Q960 362 1360 532V690M654 498V690M765 463V690M865 446V690M1055 446V690M1155 463V690M1266 498V690M135 452H560M1360 452H1785'},
  military_base: {land:'earth', silhouette:'M145 690V494Q520 195 895 494V690ZM1060 690V470H1690V690ZM1470 470V325H1550V470Z', detail:'M229 690V520H811V690M430 520V690M610 520V690M145 494H895M1060 533H1690M1510 325V227M1450 254H1580'},
  battlefield_open: {land:'earth', silhouette:'M0 666L180 613 435 636 622 523 875 560 1105 493 1480 602 1705 560 1920 623V719H0Z', detail:'M293 698q160 -82 306 0M899 673l110 -37 126 32M1370 690l73 -44 83 31M719 610l33 -94m-51 40l62 7'},
  trench_line: {land:'earth', silhouette:'M0 637L305 607 515 655 790 585 1055 632 1345 570 1602 608 1920 566V723L1615 771 1350 723 1057 805 790 755 530 843 320 780 0 833Z', detail:'M0 695l320 -44 210 62 260 -79 270 50 290 -65 250 54 320 -47M530 715v128M790 635v120M1060 685v120M1350 619v104'},
  refugee_road: {land:'earth', silhouette:'M0 655L285 532 495 580 690 470 860 518 1030 410 1230 552 1510 475 1920 622V698H0Z', detail:'M654 665l66 -76 65 76Zm680 5l65 -79 67 79ZM720 589v76m680 -74v79M306 690l55 -100 60 100'},
  village_square: {land:'field', silhouette:'M150 700V489L385 350 620 489V700ZM730 700V460L960 300 1190 460V700ZM1300 700V516L1525 378 1750 516V700Z', detail:'M150 489H620M730 460H1190M1300 516H1750M890 700V539H1030V700M365 700V566H470V700M1480 700V580H1570V700'},
  protest_square: {land:'street', silhouette:'M110 690V470H550V690ZM1370 690V470H1810V690ZM530 711H1390L1250 754H670Z', detail:'M890 711V578H1030V711M795 578H1125M825 571Q960 380 1095 571M920 575Q960 420 1000 575M110 530H550M1370 530H1810'},
  rally_stadium: {land:'street', silhouette:'M0 390Q960 690 1920 390V675Q960 950 0 675ZM610 698V418H1310V698Z', detail:'M0 455Q960 755 1920 455M0 525Q960 825 1920 525M0 595Q960 895 1920 595M610 418H1310M660 462L1260 670M1260 462L660 670M770 698H1150'},
  motorcade_road: {land:'street', silhouette:'M0 680V415H320V518H530V393H710V665H1200V415H1470V520H1675V363H1920V680Z', detail:'M120 680V515M320 680V610M1530 680V595M1730 680V505M0 702H1920M0 750H1920'},
  bridge: {land:'water', silhouette:'M0 610H1920V653H0ZM495 806V285H557V806ZM1363 806V285H1425V806Z', detail:'M0 610Q370 570 526 287Q960 870 1394 287Q1550 570 1920 610M238 538V610M730 499V610M960 580V610M1190 499V610M1682 538V610'},
  oil_field: {land:'sand', silhouette:'M295 685L411 454H470L585 685ZM1000 685L1080 500H1140L1230 685ZM1550 685V360H1580V685Z', detail:'M175 561L744 437L782 509L712 554M716 539V680M890 566L1340 478L1365 535L1332 569M1332 569V683M1515 391H1610'},
  mine_entrance: {land:'earth', silhouette:'M0 695L220 502 430 526 768 309 1020 373 1220 516 1490 424 1920 665V713H0Z', detail:'M704 710V522H990V710M745 710V550H949V710M790 710l-160 165m284 -165l160 165M210 569l135 -22m755 2l152 90m180 -107l147 65'},
  desert: {land:'sand', silhouette:'M0 649Q330 382 710 598Q1190 385 1540 581Q1760 496 1920 598V731H0Z', detail:'M0 673Q370 493 778 692M800 687Q1350 453 1920 670M300 694v-98m0 50q-58 -10 -58 -59m58 42q48 -4 48 -50'},
  mountains_snow: {land:'snow', silhouette:'M0 675L377 326 550 465 935 170 1310 497 1490 359 1920 676V733H0Z', detail:'M219 472l158 -146 170 139 -124 -48 -55 48 -67 -27ZM734 325l201 -155 209 182 -114 -49 -83 38 -77 -40ZM1370 451l120 -92 145 104 -99 -35 -55 36 -48 -30Z'},
  palace_old: {land:'earth', silhouette:'M200 700V300H1700V700Z', detail:''},
  castle: {land:'earth', silhouette:'M200 700V300H1700V700Z', detail:''},
} as const satisfies Record<string, Site>;

export type ExteriorName = keyof typeof EXTERIORS;
export type ExteriorSet = {
  kind: ExteriorName;
  weather?: typeof WEATHER[number];
  time?: typeof TIMES[number];
  state?: 'open' | 'closed' | 'green' | 'dry';
  flag?: string;
  flagSize?: 'big';
  ambient?: typeof AMBIENT_MODES[number];
};

export function isExterior(set: {kind?: unknown}): set is ExteriorSet {
  return typeof set.kind === 'string' && Object.hasOwn(EXTERIORS, set.kind);
}

export const EXTERIOR_MARKS: Readonly<Record<string, {x: number; ground: number; sit?: boolean}>> = {
  left: {x: 460, ground: 900},
  center: {x: 960, ground: 900},
  right: {x: 1460, ground: 900},
  near_left: {x: 580, ground: 1000},
  near_right: {x: 1340, ground: 1000},
};

export function exteriorWarnings(shots: readonly unknown[], validFlag: (flag: unknown) => boolean) {
  const warnings: string[] = [];
  shots.forEach((raw, i) => {
    const shot = raw as {set?: {kind?: unknown}; actors?: {at?: unknown}[]};
    if (!shot.set || !isExterior(shot.set)) return;
    const {kind, weather, time, state, flag, ambient} = shot.set;
    const warn = (field: string, value: unknown) => warnings.push(`shot ${i + 1}: ${field} invalid value "${String(value)}" in ${kind}`);
    if (weather !== undefined && !WEATHER.includes(weather)) warn('set.weather', weather);
    if (time !== undefined && !TIMES.includes(time)) warn('set.time', time);
    if (ambient !== undefined && !AMBIENT_MODES.includes(ambient)) warn('set.ambient', ambient);
    if (flag !== undefined && !validFlag(flag)) warn('set.flag', flag);
    const states = kind === 'farm_field' ? ['green', 'dry'] : kind === 'rust_belt_factory' ? ['open', 'closed'] : [];
    if (state !== undefined && !states.includes(state)) warn('set.state', state);
    shot.actors?.forEach(({at}, actor) => {
      if (typeof at === 'string' && at.startsWith('mark:') && !Object.hasOwn(EXTERIOR_MARKS, at.slice(5))) warn(`actors[${actor}].at`, at);
    });
  });
  return warnings;
}
