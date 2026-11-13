import {C, FONT, RIG} from './theme';
import {Children, cloneElement, isValidElement, useId} from 'react';

export type PropOptions = {tone?: 'primary' | 'warn' | 'neutral'; label?: string; stack?: number; open?: boolean; state?: 'open' | 'closed' | 'ajar'; held?: boolean};
export const PROP_SYMBOLS = ['question_mark','exclamation','hearts','X_mark','check_mark','lightning','fire_small','smoke_puff','ripple'] as const;

// Small drawn objects for studio exhibits and icon rows. Each is centred on (0, 0) and fits in about 300 x 300.
// Add new ones here and name them in the beat sheet; never draw one-off props inside a shot.
const ink = {stroke: C.ink, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const propShadow = (rx: number, cy: number) => <ellipse cx={0} cy={cy} rx={rx} ry={9} fill="rgba(40,32,28,0.18)" />;

export const PROPS: Record<string, (options?: PropOptions) => React.ReactNode> = {
  gavel_hand: () => <g transform="rotate(-32)">
    <path d="M-14 -43 H12 L14 105 Q0 120 -14 105Z" fill="#7a5133" {...ink}/>
    <rect x={-88} y={-100} width={176} height={66} rx={12} fill="#a8703f" {...ink}/>
    <path d="M-83 -52 H83 V-39 H-83Z" fill="#7a5133"/>
    <rect x={-19} y={-100} width={38} height={66} fill="#e2c36b" {...ink} strokeWidth={5}/>
    <path d="M-64 -96 V-38 M64 -96 V-38" fill="none" {...ink} strokeWidth={5}/>
  </g>,
  ballot_paper: (options) => packProp('ballot_paper', options),
  ballot_box_slot: (options) => packProp('ballot_box_slot', options),
  voting_booth: (options) => packProp('voting_booth', options),
  voting_machine: (options) => packProp('voting_machine', options),
  ID_card: (options) => packProp('ID_card', options),
  passport: (options) => packProp('passport', options),
  visa_stamp: (options) => packProp('visa_stamp', options),
  oath_book: (options) => packProp('oath_book', options),
  podium_seal: (options) => packProp('podium_seal', options),
  lectern_with_mics: (options) => packProp('lectern_with_mics', options),
  nameplate: (options) => packProp('nameplate', options),
  rosette: (options) => packProp('rosette', options),
  campaign_button: (options) => packProp('campaign_button', options),
  bumper_sticker: (options) => packProp('bumper_sticker', options),
  megaphone: (options) => packProp('megaphone', options),
  banner_pole: (options) => packProp('banner_pole', options),
  scales_of_justice: (options) => packProp('scales_of_justice', options),
  law_book_stack: (options) => packProp('law_book_stack', options),
  constitution_scroll: (options) => packProp('constitution_scroll', options),
  treaty_document: (options) => packProp('treaty_document', options),
  signature_pen: (options) => packProp('signature_pen', options),
  seal_stamp: (options) => packProp('seal_stamp', options),
  red_folder: (options) => packProp('red_folder', options),
  classified_stamp: (options) => packProp('classified_stamp', options),
  shredder: (options) => packProp('shredder', options),
  handcuffs: (options) => packProp('handcuffs', options),
  police_badge: (options) => packProp('police_badge', options),
  witness_stand_bible: (options) => packProp('witness_stand_bible', options),
  subpoena: (options) => packProp('subpoena', options),
  indictment_papers: (options) => packProp('indictment_papers', options),
  microphone_stand: (options) => packProp('microphone_stand', options),
  press_pass: (options) => packProp('press_pass', options),
  camera_flash: (options) => packProp('camera_flash', options),
  boom_mic: (options) => packProp('boom_mic', options),
  earpiece: (options) => packProp('earpiece', options),
  suitcase_cash: (options) => packProp('suitcase_cash', options),
  envelope_cash: (options) => packProp('envelope_cash', options),
  gift_box: (options) => packProp('gift_box', options),
  golden_key: (options) => packProp('golden_key', options),
  sceptre: (options) => packProp('sceptre', options),
  throne: (options) => packProp('throne', options),
  medal: (options) => packProp('medal', options),
  trophy: (options) => packProp('trophy', options),
  torch: (options) => packProp('torch', options),
  ballot_tally_board: (options) => packProp('ballot_tally_board', options),
  banknote_stack: (options) => packProp('banknote_stack', options),
  coin_stack: (options) => packProp('coin_stack', options),
  coin_pile: (options) => packProp('coin_pile', options),
  gold_bar_stack: (options) => packProp('gold_bar_stack', options),
  credit_card: (options) => packProp('credit_card', options),
  atm: (options) => packProp('atm', options),
  cash_register: (options) => packProp('cash_register', options),
  piggy_bank: (options) => packProp('piggy_bank', options),
  safe: (options) => packProp('safe', options),
  vault_door: (options) => packProp('vault_door', options),
  ledger: (options) => packProp('ledger', options),
  calculator: (options) => packProp('calculator', options),
  receipt: (options) => packProp('receipt', options),
  invoice: (options) => packProp('invoice', options),
  mortgage_papers: (options) => packProp('mortgage_papers', options),
  house_for_sale_sign: (options) => packProp('house_for_sale_sign', options),
  eviction_notice: (options) => packProp('eviction_notice', options),
  pay_slip: (options) => packProp('pay_slip', options),
  tax_form: (options) => packProp('tax_form', options),
  bill_pile: (options) => packProp('bill_pile', options),
  debt_chain: (options) => packProp('debt_chain', options),
  stock_ticker_board: (options) => packProp('stock_ticker_board', options),
  bull_statue: (options) => packProp('bull_statue', options),
  bear_statue: (options) => packProp('bear_statue', options),
  graph_arrow_up: (options) => packProp('graph_arrow_up', options),
  graph_arrow_down: (options) => packProp('graph_arrow_down', options),
  bubble: (options) => packProp('bubble', options),
  balloon: (options) => packProp('balloon', options),
  rocket: (options) => packProp('rocket', options),
  anvil: (options) => packProp('anvil', options),
  dynamite_stick_cartoon: (options) => packProp('dynamite_stick_cartoon', options),
  money_bag: (options) => packProp('money_bag', options),
  wallet_empty: (options) => packProp('wallet_empty', options),
  gas_pump: (options) => packProp('gas_pump', options),
  oil_barrel: (options) => packProp('oil_barrel', options),
  wheat_sack: (options) => packProp('wheat_sack', options),
  bread_loaf: (options) => packProp('bread_loaf', options),
  shopping_cart: (options) => packProp('shopping_cart', options),
  price_tag: (options) => packProp('price_tag', options),
  barcode_scanner: (options) => packProp('barcode_scanner', options),
  desktop_monitor: (options) => packProp('desktop_monitor', options),
  server_rack: (options) => packProp('server_rack', options),
  chip: (options) => packProp('chip', options),
  satellite: (options) => packProp('satellite', options),
  phone_smart: (options) => packProp('phone_smart', options),
  phone_old: (options) => packProp('phone_old', options),
  radio: (options) => packProp('radio', options),
  newspaper_stack: (options) => packProp('newspaper_stack', options),
  front_page: (options) => packProp('front_page', options),
  tablet: (options) => packProp('tablet', options),
  camera_dslr: (options) => packProp('camera_dslr', options),
  film_reel: (options) => packProp('film_reel', options),
  hard_drive: (options) => packProp('hard_drive', options),
  wifi_sign: (options) => packProp('wifi_sign', options),
  padlock: (options) => packProp('padlock', options),
  key: (options) => packProp('key', options),
  hacker_hood_silhouette: (options) => packProp('hacker_hood_silhouette', options),
  robot_head: (options) => packProp('robot_head', options),
  battery: (options) => packProp('battery', options),
  solar_panel: (options) => packProp('solar_panel', options),
  wind_turbine: (options) => packProp('wind_turbine', options),
  rifle_silhouette: (options) => packProp('rifle_silhouette', options),
  tank_icon: (options) => packProp('tank_icon', options),
  missile: (options) => packProp('missile', options),
  drone: (options) => packProp('drone', options),
  grenade_cartoon_outline: (options) => packProp('grenade_cartoon_outline', options),
  bunker_door: (options) => packProp('bunker_door', options),
  barbed_wire: (options) => packProp('barbed_wire', options),
  sandbags: (options) => packProp('sandbags', options),
  radar_dish: (options) => packProp('radar_dish', options),
  helmet: (options) => packProp('helmet', options),
  dog_tags: (options) => packProp('dog_tags', options),
  flag_coffin_silhouette: (options) => packProp('flag_coffin_silhouette', options),
  white_flag: (options) => packProp('white_flag', options),
  peace_dove: (options) => packProp('peace_dove', options),
  olive_branch: (options) => packProp('olive_branch', options),
  map_table: (options) => packProp('map_table', options),
  binoculars: (options) => packProp('binoculars', options),
  house: (options) => packProp('house', options),
  apartment_block: (options) => packProp('apartment_block', options),
  mailbox: (options) => packProp('mailbox', options),
  car_keys: (options) => packProp('car_keys', options),
  bus_stop_sign: (options) => packProp('bus_stop_sign', options),
  hospital_bed: (options) => packProp('hospital_bed', options),
  pill_bottle: (options) => packProp('pill_bottle', options),
  syringe_icon: (options) => packProp('syringe_icon', options),
  school_desk: (options) => packProp('school_desk', options),
  textbook: (options) => packProp('textbook', options),
  lunchbox: (options) => packProp('lunchbox', options),
  stove: (options) => packProp('stove', options),
  pot: (options) => packProp('pot', options),
  fridge: (options) => packProp('fridge', options),
  sofa: (options) => packProp('sofa', options),
  bed: (options) => packProp('bed', options),
  window: (options) => packProp('window', options),
  door: (options) => packProp('door', options),
  clock: (options) => packProp('clock', options),
  calendar_page: (options) => packProp('calendar_page', options),
  alarm_clock: (options) => packProp('alarm_clock', options),
  umbrella: (options) => packProp('umbrella', options),
  work_boots: (options) => packProp('work_boots', options),
  hard_hat: (options) => packProp('hard_hat', options),
  lunch_pail: (options) => packProp('lunch_pail', options),
  toolbox: (options) => packProp('toolbox', options),
  wrench: (options) => packProp('wrench', options),
  plant_pot: (options) => packProp('plant_pot', options),
  flag_stand: (options) => packProp('flag_stand', options),
  question_mark: (options) => packProp('question_mark', options),
  exclamation: (options) => packProp('exclamation', options),
  hearts: (options) => packProp('hearts', options),
  X_mark: (options) => packProp('X_mark', options),
  check_mark: (options) => packProp('check_mark', options),
  lightning: (options) => packProp('lightning', options),
  fire_small: (options) => packProp('fire_small', options),
  smoke_puff: (options) => packProp('smoke_puff', options),
  ripple: (options) => packProp('ripple', options),
  drop: () => (
    <g>
      <path d="M0 -140 C60 -50 96 0 96 50 A96 96 0 0 1 -96 50 C-96 0 -60 -50 0 -140 Z" fill="#2f8fd6" {...ink} />
      <path d="M-52 52 A54 54 0 0 0 -10 104" fill="none" stroke="#bfe3fb" strokeWidth={12} strokeLinecap="round" />
    </g>
  ),
  stone: () => (
    <g>
      <ellipse cx={0} cy={136} rx={120} ry={14} fill="rgba(40,32,28,0.18)" />
      <path d="M-70 136 L-82 -90 Q-70 -140 0 -144 Q70 -140 78 -84 L72 136 Z" fill="#9a9a94" {...ink} />
      <path d="M-40 -60 l18 24 M20 10 l-14 30 M36 -96 l10 20" fill="none" stroke="#6f6f6a" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  crown: () => (
    <g>
      <path d="M-120 70 L-136 -70 L-66 -4 L0 -110 L66 -4 L136 -70 L120 70 Z" fill="#f0b429" {...ink} />
      <rect x={-120} y={70} width={240} height={34} fill="#d99a1c" {...ink} />
      {[-136, 0, 136].map((x, i) => (
        <circle key={i} cx={x} cy={i === 1 ? -110 : -70} r={13} fill={C.red} {...ink} strokeWidth={4} />
      ))}
    </g>
  ),
  coin: () => (
    <g>
      <circle r={120} fill="#f0b429" {...ink} />
      <circle r={92} fill="none" stroke="#b67f10" strokeWidth={5} />
      <text y={38} fontFamily={FONT} fontSize={120} fill="#8a5f0a" textAnchor="middle">
        $
      </text>
    </g>
  ),
  stopwatch: () => (
    <g>
      <rect x={-18} y={-150} width={36} height={30} rx={6} fill="#8d8d8d" {...ink} />
      <circle cy={8} r={122} fill="#f4f1ea" {...ink} />
      {[...Array(12)].map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={Math.sin(a) * 98} y1={8 - Math.cos(a) * 98} x2={Math.sin(a) * 110} y2={8 - Math.cos(a) * 110} stroke={C.ink} strokeWidth={5} />;
      })}
      <line x1={0} y1={8} x2={62} y2={-48} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
      <circle cy={8} r={9} fill={C.ink} />
    </g>
  ),
  question: () => (
    <text y={90} fontFamily={FONT} fontSize={300} fill={C.ink} textAnchor="middle">
      ?
    </text>
  ),
  biplane: () => (
    <g>
      <rect x={-150} y={-62} width={300} height={16} rx={6} fill="#e9dfc6" {...ink} strokeWidth={5} />
      <rect x={-150} y={34} width={300} height={16} rx={6} fill="#e9dfc6" {...ink} strokeWidth={5} />
      {[-120, -60, 0, 60, 120].map((x) => (
        <line key={x} x1={x} y1={-46} x2={x} y2={34} stroke={C.ink} strokeWidth={4} />
      ))}
      <path d="M-120 -46 L-60 34 M-60 -46 L0 34 M0 -46 L60 34 M60 -46 L120 34" fill="none" stroke={C.ink} strokeWidth={2} opacity={0.6} />
      <path d="M-34 60 L-70 96 M34 60 L70 96 M-96 96 L96 96" fill="none" {...ink} strokeWidth={5} />
      <ellipse cx={0} cy={20} rx={30} ry={11} fill="#7a5133" {...ink} strokeWidth={4} />
    </g>
  ),
  camera: () => (
    <g>
      <path d="M0 10 L-90 150 M0 10 L90 150 M0 10 L0 150" fill="none" {...ink} strokeWidth={8} />
      <rect x={-78} y={-110} width={156} height={120} rx={8} fill="#7a5133" {...ink} />
      <path d="M78 -90 L136 -70 L136 -30 L78 -10 Z" fill="#3a2c24" {...ink} />
      <circle cx={140} cy={-50} r={24} fill="#9fd0ee" {...ink} />
      <rect x={-50} y={-134} width={60} height={26} rx={5} fill="#5a3b26" {...ink} />
    </g>
  ),
  wheel: () => (
    <g>
      <circle r={120} fill="#8a5a33" {...ink} />
      <circle r={92} fill="#e9dfc6" {...ink} />
      {[...Array(8)].map((_, i) => (
        <line key={i} x1={0} y1={0} x2={Math.cos((i / 8) * Math.PI * 2) * 92} y2={Math.sin((i / 8) * Math.PI * 2) * 92} stroke={C.ink} strokeWidth={7} />
      ))}
      <circle r={20} fill="#5a3b26" {...ink} />
    </g>
  ),
  banknote: () => (
    <g>
      <rect x={-140} y={-74} width={280} height={148} rx={10} fill="#8fc49a" {...ink} />
      <circle r={44} fill="#c9e6cf" {...ink} strokeWidth={4} />
      <text y={22} fontFamily={FONT} fontSize={64} fill="#2f6d3f" textAnchor="middle">
        $
      </text>
    </g>
  ),
  // animals and vehicles face right; in a scene, "flip": true turns one round and "move" makes it travel
  horse: () => (
    <g>
      <path d="M-78 30 L-84 132 M-40 34 L-36 132 M52 34 L48 132 M88 26 L96 132" fill="none" {...ink} strokeWidth={13} />
      <path d="M-112 -6 C-140 10 -134 60 -122 84" fill="none" stroke="#4a3122" strokeWidth={16} strokeLinecap="round" />
      <path d="M-108 -30 C-112 -62 -60 -60 -10 -58 C30 -58 56 -70 70 -112 L112 -140 C132 -120 150 -92 146 -76 C132 -66 118 -76 106 -78 C104 -40 110 -6 100 28 C60 48 -60 48 -98 34 C-112 20 -108 -8 -108 -30 Z" fill="#a8703f" {...ink} />
      <path d="M70 -112 C56 -126 66 -150 84 -150 C80 -136 96 -128 112 -140" fill="#4a3122" {...ink} strokeWidth={5} />
      <path d="M96 -150 L100 -172 L114 -148 Z" fill="#a8703f" {...ink} strokeWidth={5} />
      <circle cx={118} cy={-110} r={5} fill={C.ink} />
      <path d="M-44 -58 C-40 -30 20 -28 30 -58 Z" fill="#b3402f" {...ink} strokeWidth={5} />
    </g>
  ),
  dog: () => (
    <g>
      <path d="M-58 30 L-60 96 M-30 34 L-28 96 M34 34 L32 96 M60 28 L64 96" fill="none" {...ink} strokeWidth={11} />
      <path d="M-80 -6 C-104 -30 -98 -58 -84 -66" fill="none" {...ink} strokeWidth={11} />
      <path d="M-84 0 C-86 -26 -40 -30 20 -28 C40 -30 48 -52 56 -74 C80 -92 122 -78 124 -50 L146 -40 C148 -22 128 -16 106 -18 C96 0 84 30 70 38 C30 50 -50 48 -76 36 C-84 26 -84 12 -84 0 Z" fill="#d9b382" {...ink} />
      <path d="M62 -78 C50 -60 52 -30 66 -22 C78 -40 78 -64 74 -82 Z" fill="#8a5a3c" {...ink} strokeWidth={5} />
      <circle cx={102} cy={-54} r={5} fill={C.ink} />
      <circle cx={144} cy={-38} r={7} fill={C.ink} />
    </g>
  ),
  car: () => (
    <g>
      <path d="M-146 40 L-146 -6 C-140 -22 -112 -26 -96 -30 L-60 -84 C-52 -94 40 -94 54 -84 L94 -30 C126 -26 146 -16 146 2 L146 40 Z" fill="#3d6aa3" {...ink} />
      <path d="M-78 -32 L-50 -74 L-8 -74 L-8 -32 Z M6 -32 L6 -74 L44 -74 L74 -32 Z" fill="#cfe6f5" {...ink} strokeWidth={5} />
      <path d="M-146 14 L146 14" fill="none" stroke={C.ink} strokeWidth={4} opacity={0.4} />
      <rect x={128} y={-10} width={18} height={14} rx={4} fill="#f3d36b" {...ink} strokeWidth={4} />
      <circle cx={-86} cy={44} r={30} fill="#2b2623" {...ink} /><circle cx={-86} cy={44} r={12} fill="#b9bec2" />
      <circle cx={88} cy={44} r={30} fill="#2b2623" {...ink} /><circle cx={88} cy={44} r={12} fill="#b9bec2" />
    </g>
  ),
  bus: () => (
    <g>
      <rect x={-150} y={-96} width={300} height={140} rx={16} fill="#e0a52e" {...ink} />
      <path d="M-150 6 L150 6" fill="none" stroke={C.ink} strokeWidth={5} />
      {[-128, -76, -24, 28].map((x) => <rect key={x} x={x} y={-76} width={42} height={50} rx={5} fill="#cfe6f5" {...ink} strokeWidth={5} />)}
      <rect x={86} y={-76} width={50} height={104} rx={5} fill="#cfe6f5" {...ink} strokeWidth={5} />
      <circle cx={-90} cy={48} r={28} fill="#2b2623" {...ink} /><circle cx={-90} cy={48} r={11} fill="#b9bec2" />
      <circle cx={78} cy={48} r={28} fill="#2b2623" {...ink} /><circle cx={78} cy={48} r={11} fill="#b9bec2" />
    </g>
  ),
  podium: () => (
    <g>
      <path d="M-70 -70 L70 -70 L56 140 L-56 140 Z" fill="#8a5a3c" {...ink} />
      <rect x={-86} y={-92} width={172} height={26} rx={6} fill="#a8703f" {...ink} />
      <circle cy={30} r={34} fill="#27344f" {...ink} strokeWidth={5} /><circle cy={30} r={22} fill="none" stroke="#e2c36b" strokeWidth={4} />
      <path d="M-18 -92 L-26 -140 M18 -92 L26 -140" fill="none" {...ink} strokeWidth={5} />
      <ellipse cx={-28} cy={-146} rx={9} ry={12} fill="#2b2623" /><ellipse cx={28} cy={-146} rx={9} ry={12} fill="#2b2623" />
    </g>
  ),
  tv_camera: () => (
    <g>
      <path d="M0 10 L-70 146 M0 10 L70 146 M0 10 L0 146" fill="none" {...ink} strokeWidth={9} />
      <rect x={-96} y={-96} width={150} height={104} rx={12} fill="#3b4252" {...ink} />
      <path d="M54 -72 L128 -100 L128 12 L54 -16 Z" fill="#2b2623" {...ink} />
      <circle cx={128} cy={-44} r={30} fill="#9fd4f5" {...ink} strokeWidth={5} />
      <rect x={-70} y={-128} width={70} height={30} rx={8} fill="#3b4252" {...ink} strokeWidth={5} />
      <circle cx={-66} cy={-66} r={9} fill="#d6402c" />
    </g>
  ),
  microphone: () => (
    <g>
      <path d="M0 40 L0 130 M-50 134 L50 134" fill="none" {...ink} strokeWidth={10} />
      <path d="M-52 -30 C-52 60 52 60 52 -30" fill="none" {...ink} strokeWidth={8} />
      <rect x={-34} y={-140} width={68} height={150} rx={34} fill="#b9bec2" {...ink} />
      <path d="M-34 -90 H34 M-34 -56 H34 M-34 -22 H34" fill="none" stroke={C.ink} strokeWidth={4} opacity={0.5} />
    </g>
  ),
  briefcase: () => (
    <g>
      <path d="M-44 -70 L-44 -106 L44 -106 L44 -70" fill="none" {...ink} strokeWidth={10} />
      <rect x={-136} y={-72} width={272} height={176} rx={16} fill="#7a5230" {...ink} />
      <path d="M-136 -6 H136" fill="none" stroke={C.ink} strokeWidth={5} />
      <rect x={-20} y={-24} width={40} height={36} rx={6} fill="#e2c36b" {...ink} strokeWidth={5} />
    </g>
  ),
  ballot_box: () => (
    <g>
      <rect x={-34} y={-150} width={84} height={104} rx={4} fill={C.white} {...ink} strokeWidth={5} transform="rotate(8)" />
      <path d="M-8 -118 l14 14 l26 -30" fill="none" stroke="#3f8f4f" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" transform="rotate(8)" />
      <rect x={-124} y={-50} width={248} height={176} rx={10} fill="#4f6a8a" {...ink} />
      <rect x={-136} y={-70} width={272} height={34} rx={8} fill="#3d5470" {...ink} />
      <rect x={-50} y={-58} width={100} height={10} rx={5} fill={C.ink} />
    </g>
  ),
  phone: () => (
    <g>
      <rect x={-72} y={-136} width={144} height={272} rx={22} fill="#2b2623" {...ink} />
      <rect x={-58} y={-110} width={116} height={206} rx={6} fill="#9fd4f5" />
      <circle cy={116} r={9} fill="#b9bec2" />
    </g>
  ),
  newspaper: () => (
    <g>
      <rect x={-130} y={-110} width={260} height={220} rx={6} fill="#f1ede2" {...ink} />
      <rect x={-108} y={-90} width={216} height={30} fill={C.ink} />
      <rect x={-108} y={-44} width={96} height={80} fill="#b9bec2" />
      <path d="M4 -40 H108 M4 -18 H108 M4 4 H108 M4 26 H90 M-108 54 H108 M-108 76 H108" fill="none" stroke="#8b8478" strokeWidth={7} strokeLinecap="round" />
    </g>
  ),
  campaign_sign: () => (
    <g>
      {propShadow(54, 142)}
      <rect x={-10} y={-25} width={20} height={162} rx={4} fill="#8a5a3c" {...ink} />
      <path d="M-116 -134 H112 L128 -124 V-29 H-116 Z" fill="#3d5470" {...ink} />
      <rect x={-126} y={-128} width={240} height={100} rx={5} fill="#f1ede2" {...ink} />
      <path d="M-109 -110 H98 M-109 -45 H98" fill="none" stroke="#4f6a8a" strokeWidth={7} />
    </g>
  ),
  lawn_sign: () => (
    <g>
      {propShadow(95, 120)}
      <path d="M-81 30 V114 M81 30 V114 M-81 78 H81" fill="none" {...ink} strokeWidth={9} />
      <path d="M-118 -96 H114 L138 -84 V37 H-118 Z" fill="#27344f" {...ink} />
      <rect x={-138} y={-90} width={256} height={126} rx={4} fill="#4f6a8a" {...ink} />
      <path d="M-122 -70 H102 M-122 16 H102" fill="none" stroke="#f1ede2" strokeWidth={9} />
    </g>
  ),
  donation_jar: () => (
    <g>
      {propShadow(104, 132)}
      <path d="M-68 -96 H68 Q68 -75 91 -57 Q103 -47 103 -22 V94 Q103 121 77 123 H-77 Q-103 121 -103 94 V-22 Q-103 -47 -91 -57 Q-68 -75 -68 -96 Z" fill="#cfe6f5" {...ink} />
      <path d="M69 -72 Q99 -52 99 -23 V92 Q99 117 76 118 H58 Q77 108 77 90 V-42 Z" fill="#9fd4f5" />
      <rect x={-73} y={-118} width={146} height={29} rx={7} fill="#b9bec2" {...ink} />
      <path d="M-26 -107 H26" fill="none" {...ink} />
      <path d="M-61 15 l60 11 -8 37 -60 -11 Z M7 34 l57 -13 8 38 -57 13 Z" fill="#8fc49a" {...ink} strokeWidth={4} />
      <circle cx={-27} cy={83} r={19} fill="#e2c36b" {...ink} strokeWidth={4} /><circle cx={28} cy={92} r={17} fill="#f0b429" {...ink} strokeWidth={4} />
    </g>
  ),
  cheque: () => (
    <g>
      {propShadow(132, 94)}
      <rect x={-125} y={-76} width={262} height={157} rx={5} fill="#b9bec2" {...ink} />
      <rect x={-137} y={-85} width={262} height={157} rx={5} fill="#f1ede2" {...ink} />
      <path d="M-117 -62 H-45 M49 -59 H105 M-116 -17 H28 M-116 13 H105 M25 49 H105" fill="none" stroke="#8b8478" strokeWidth={6} strokeLinecap="round" />
      <rect x={51} y={-31} width={54} height={23} rx={3} fill="#cfe6f5" {...ink} strokeWidth={4} />
    </g>
  ),
  laptop: () => (
    <g>
      {propShadow(144, 103)}
      <path d="M-104 -109 H107 L119 -99 V48 H-104 Z" fill="#27344f" {...ink} />
      <rect x={-116} y={-105} width={223} height={146} rx={10} fill="#3b4252" {...ink} />
      <rect x={-99} y={-86} width={189} height={107} rx={5} fill="#9fd4f5" {...ink} strokeWidth={4} />
      <path d="M-116 39 H107 L145 79 V92 H-145 V79 Z" fill="#b9bec2" {...ink} />
      <path d="M-97 51 H92 M-110 63 H106 M-28 78 H28" fill="none" {...ink} strokeWidth={5} />
    </g>
  ),
  desk_phone: () => (
    <g>
      {propShadow(139, 112)}
      <path d="M-98 -43 H108 L137 91 L114 101 H-129 Z" fill="#27344f" {...ink} />
      <path d="M-108 -43 H100 L118 91 H-138 Z" fill="#4f6a8a" {...ink} />
      <path d="M-122 -57 Q-113 -96 -71 -106 Q0 -120 70 -105 Q106 -96 119 -58 L113 -35 Q106 -26 70 -36 L52 -60 Q0 -77 -56 -61 L-76 -36 Q-108 -25 -119 -37 Z" fill="#27344f" {...ink} />
      <rect x={-31} y={-33} width={67} height={18} rx={3} fill="#cfe6f5" {...ink} strokeWidth={4} />
      {[-18, 1, 20].map(x => <path key={x} d={`M${x} 6 v2 m0 15 v2 m0 15 v2`} fill="none" stroke="#f1ede2" strokeWidth={10} strokeLinecap="round" />)}
    </g>
  ),
  tv_set: () => (
    <g>
      {propShadow(139, 125)}
      <path d="M-14 -74 L-57 -139 M-14 -74 L27 -142 M-89 93 L-99 115 M93 93 L103 115" fill="none" {...ink} strokeWidth={9} />
      <path d="M-120 -74 H111 L142 -58 V82 L115 99 H-120 Z" fill="#5a3b26" {...ink} />
      <rect x={-141} y={-70} width={258} height={168} rx={14} fill="#8a5a3c" {...ink} />
      <rect x={-124} y={-51} width={172} height={130} rx={25} fill="#9fd4f5" {...ink} />
      <path d="M-109 -27 l29 -14 M-109 -10 l46 -25 M69 39 H100 M69 53 H100" fill="none" stroke="#f1ede2" strokeWidth={6} strokeLinecap="round" />
      <circle cx={84} cy={-22} r={14} fill="#b9bec2" {...ink} strokeWidth={4} />
    </g>
  ),
  teleprompter: () => (
    <g>
      {propShadow(106, 140)}
      <path d="M10 19 L-89 133 M10 19 V135 M10 19 L99 133" fill="none" {...ink} strokeWidth={10} />
      <path d="M-107 -123 H40 L125 -37 H-22 Z" fill="#cfe6f5" {...ink} />
      <path d="M40 -123 L125 -37 L119 -20 L32 -107 Z" fill="#4f6a8a" {...ink} strokeWidth={5} />
      <path d="M-80 -108 H17 M-60 -87 H3" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
      <path d="M-123 -19 H85 L117 -38 L99 11 H-105 Z" fill="#3b4252" {...ink} />
      <path d="M-83 -8 H66" fill="none" stroke="#9fd4f5" strokeWidth={7} strokeLinecap="round" />
    </g>
  ),
  church_pulpit: () => (
    <g>
      {propShadow(122, 140)}
      <path d="M-82 -81 H89 L113 -57 V125 H-81 Z" fill="#5a3b26" {...ink} />
      <path d="M-97 -84 H85 L72 117 H-84 Z" fill="#8a5a3c" {...ink} />
      <path d="M-107 -80 L-93 -129 H71 L104 -80 Z" fill="#a8703f" {...ink} />
      <path d="M-66 -55 H55 V91 H-66 Z" fill="#7a5133" {...ink} strokeWidth={5} />
      <path d="M-7 -38 V60 M-42 -6 H28" fill="none" stroke="#e2c36b" strokeWidth={15} strokeLinecap="round" />
      <path d="M-105 116 H110 V135 H-105 Z" fill="#a8703f" {...ink} />
    </g>
  ),
  moving_box: () => (
    <g>
      {propShadow(146, 136)}
      <path d="M83 -47 L140 -86 V86 L83 128 Z" fill="#a8703f" {...ink} />
      <path d="M-139 -47 L-78 -86 H140 L83 -47 Z" fill="#e9dfc6" {...ink} />
      <path d="M-139 -47 H83 V128 H-139 Z" fill="#d9b382" {...ink} />
      <path d="M-26 -47 L34 -86 M-26 -47 V-4" fill="none" stroke="#8a5a3c" strokeWidth={15} strokeLinecap="round" />
      <rect x={-64} y={30} width={70} height={14} rx={7} fill={C.ink} />
    </g>
  ),
  sale_sign: () => (
    <g>
      {propShadow(96, 142)}
      <path d="M-114 -127 H117 V-105 H-92 V136 H-114 Z" fill="#f1ede2" {...ink} />
      <path d="M-92 -105 H-81 V134 L-92 136 Z" fill="#b9bec2" {...ink} strokeWidth={4} />
      <path d="M-57 -105 V-58 M81 -105 V-58" fill="none" {...ink} />
      <path d="M-79 -59 H108 L119 -49 V53 H-79 Z" fill="#8c3a2a" {...ink} />
      <rect x={-85} y={-55} width={190} height={105} rx={5} fill="#b3402f" {...ink} />
      <text x={10} y={21} fontFamily={FONT} fontSize={56} fill={C.white} textAnchor="middle">SALE</text>
    </g>
  ),
  gavel: () => (
    <g>
      {propShadow(128, 133)}
      <ellipse cx={-53} cy={101} rx={80} ry={27} fill="#5a3b26" {...ink} />
      <ellipse cx={-53} cy={89} rx={80} ry={23} fill="#8a5a3c" {...ink} />
      <g transform="rotate(-32)">
        <path d="M-14 -43 H12 L14 105 Q0 120 -14 105 Z" fill="#7a5133" {...ink} />
        <rect x={-88} y={-100} width={176} height={66} rx={12} fill="#a8703f" {...ink} />
        <path d="M-83 -52 H83 V-39 H-83 Z" fill="#7a5133" />
        <rect x={-19} y={-100} width={38} height={66} fill="#e2c36b" {...ink} strokeWidth={5} />
        <path d="M-64 -96 V-38 M64 -96 V-38" fill="none" {...ink} strokeWidth={5} />
      </g>
    </g>
  ),
};

// T08 drawings use the approved cast palette; legacy drawings above stay unchanged.
const pInk = {stroke: C.ink, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const pc = RIG.costume;
const shape = (d: string, fill: string = pc.blue) => <path d={d} fill={fill} {...pInk}/>;
const line = (d: string, colour: string = C.ink, width = 6) => <path d={d} fill="none" stroke={colour} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"/>;
const box = (x: number, y: number, w: number, h: number, fill: string = pc.blue, r = 6) => <g>
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} {...pInk}/>
  <path d={`M${x+w-17} ${y+7} V${y+h-7} H${x+w-5} V${y+7}Z`} fill={RIG.shade} opacity={.16}/>
  {line(`M${x+12} ${y+10} H${x+w-28}`,C.white,4)}
</g>;
const disc = (x: number, y: number, r: number, fill: string = pc.gold) => <g>
  <circle cx={x} cy={y} r={r} fill={fill} {...pInk}/>
  <path d={`M${x+r*.65} ${y-r*.6} A${r*.85} ${r*.85} 0 0 1 ${x-r*.2} ${y+r*.82}`} fill="none" stroke={RIG.shade} strokeWidth={r*.16} opacity={.18}/>
  <path d={`M${x-r*.65} ${y-r*.1} Q${x-r*.55} ${y-r*.6} ${x-r*.1} ${y-r*.67}`} fill="none" stroke={C.white} strokeWidth={4} strokeLinecap="round"/>
</g>;
const check = (x=0,y=0,s=1) => <g transform={`translate(${x} ${y}) scale(${s})`}>{line('M-25 0 L-5 22 L33 -25',pc.moss,10)}</g>;
const cross = (x=0,y=0,s=1) => <g transform={`translate(${x} ${y}) scale(${s})`}>{line('M-20 -20 L20 20 M20 -20 L-20 20',pc.red,10)}</g>;
const tinyHouse = (x=0,y=0,s=1) => <g transform={`translate(${x} ${y}) scale(${s})`}>{shape('M-42 -8 L0 -46 L42 -8Z',pc.red)}{box(-32,-8,64,52,pc.linen,0)}{box(-8,13,18,31,pc.blue,0)}</g>;
const paper = (mark: React.ReactNode, fold=true) => <g>{shape('M-94 -133 H55 L94 -94 V132 H-94Z',pc.linen)}{fold && shape('M55 -133 V-94 H94Z',pc.steel)}{line('M-71 -110 H27',C.white,5)}{line('M-71 65 H65 M-71 88 H48 M-71 111 H63',pc.brown,5)}{mark}</g>;
const book = (colour: string, mark?: React.ReactNode) => <g>{box(-96,-119,190,238,colour)}{box(-83,89,177,28,pc.linen,2)}{line('M-66 -111 V86',pc.linen,5)}{mark}</g>;
const money = (x=0,y=0,s=1) => <g transform={`translate(${x} ${y}) scale(${s})`}>{box(-124,-60,248,120,pc.moss)}{disc(0,0,34,pc.linen)}{line('M-96 -34 V34 M96 -34 V34',pc.linen,5)}</g>;
const wheels = (xs: number[],y: number,r=18) => xs.map(x => <g key={x}>{disc(x,y,r,pc.night)}<circle cx={x} cy={y} r={r*.35} fill={pc.steel}/></g>);
const star = (x=0,y=0,s=1) => <g transform={`translate(${x} ${y}) scale(${s})`}>{shape('M0 -34 L10 -10 L35 -10 L15 6 L23 31 L0 16 L-23 31 L-15 6 L-35 -10 L-10 -10Z',pc.gold)}</g>;
const stripes = (x: number,y: number,w: number,n=3) => Array.from({length:n},(_,i) => <g key={i}>{line(`M${x} ${y+i*18} H${x+w}`,pc.brown,5)}</g>);
const openState = (o: PropOptions) => o.state ? o.state !== 'closed' : Boolean(o.open);

function packArt(name: string, o: PropOptions) {
  const base = o.tone === 'warn' ? pc.red : o.tone === 'neutral' ? pc.steel : pc.blue;
  const opened = openState(o);
  switch (name) {
    case 'ballot_paper': return paper(<>{[-55,-10,35].map(y=><g key={y}>{box(-65,y,24,24,C.white,1)}{line(`M-22 ${y+12} H61`,pc.night,5)}</g>)}{check(-53,-43,.36)}</>);
    case 'ballot_box_slot': return <>{box(-113,-67,226,184,base)}{box(-124,-85,248,30,pc.night)}{line('M-50 -68 H50',C.ink,12)}{shape('M-25 -152 H49 V-80 H-25Z',pc.linen)}{check(12,-116,.4)}</>;
    case 'voting_booth': return <>{line('M-116 -140 V143 M116 -140 V143',pc.night,10)}{box(-130,-144,260,27,base)}{shape('M-106 -115 H105 V102 Q80 87 55 102 Q30 87 5 102 Q-20 87 -45 102 Q-70 87 -106 102Z',pc.plum)}{line('M-72 -100 V82 M-29 -100 V82 M16 -100 V82 M63 -100 V82',pc.linen,4)}</>;
    case 'voting_machine': return <>{box(-84,-130,168,208,base)}{box(-64,-108,128,109,pc.linen)}{check(-25,-55,.6)}{disc(41,-55,11,pc.moss)}{line('M-51 31 H31 M-51 54 H51',C.ink,7)}{line('M-57 81 L-83 140 M57 81 L83 140',pc.night,12)}</>;
    case 'ID_card': case 'press_pass': return <>{name==='press_pass' && line('M-55 -64 L-68 -141 H68 L55 -64',base,12)}{box(-126,-63,252,152,pc.linen)}{box(-105,-42,75,102,base)}{disc(-68,-13,17,pc.linen)}{shape('M-94 43 Q-94 5 -68 5 Q-42 5 -42 43Z',pc.linen)}{stripes(-12,-29,110,4)}</>;
    case 'passport': return book(base,<>{disc(16,-31,45,pc.linen)}{line('M-28 -31 H60 M16 -76 Q-18 -31 16 14 Q50 -31 16 -76Z M-16 -58 H48 M-16 -4 H48',base,4)}{line('M-25 44 H59',pc.gold,9)}</>);
    case 'visa_stamp': case 'seal_stamp': case 'classified_stamp': return <>{disc(0,-75,42,base)}{shape('M-22 -39 H22 L35 35 H-35Z',pc.brown)}{box(-89,35,178,47,name==='classified_stamp'?pc.red:base)}{box(-101,82,202,25,pc.night)}{name==='seal_stamp'?star(0,58,.5):name==='classified_stamp'?line('M-63 52 H63 M-63 67 H63',pc.night,7):check(0,57,.5)}</>;
    case 'oath_book': case 'witness_stand_bible': return book(pc.brown,<>{line('M12 -75 V43 M-23 -34 H47',pc.gold,12)}</>);
    case 'podium_seal': return <>{disc(0,0,112,base)}{disc(0,0,83,pc.gold)}{star(0,0,1.5)}{line('M-47 58 Q0 81 47 58',pc.linen,5)}</>;
    case 'lectern_with_mics': return <>{shape('M-70 -48 H70 L55 137 H-55Z',base)}{box(-93,-76,186,32,pc.brown)}{disc(0,40,34,pc.gold)}{line('M-25 -77 L-40 -125 M25 -77 L40 -125',pc.night,7)}{disc(-40,-130,11,pc.night)}{disc(40,-130,11,pc.night)}</>;
    case 'nameplate': return <>{shape('M-136 63 L-110 -30 H109 L136 63Z',pc.gold)}{box(-114,-29,228,90,base)}{line('M-88 16 H87',pc.linen,8)}</>;
    case 'rosette': case 'medal': return <>{shape('M-55 16 L-81 132 L-37 108 L-8 143 L8 32 L43 132 L65 104 L105 125 L55 12Z',base)}{disc(0,-30,name==='medal'?62:81,pc.gold)}{star(0,-30,1.05)}</>;
    case 'campaign_button': return <>{disc(0,0,109,base)}{disc(0,0,78,pc.linen)}{star(0,-8,1.3)}{line('M-43 44 H43',base,8)}</>;
    case 'bumper_sticker': return <>{box(-140,-45,280,90,base,14)}{line('M-108 -12 H108 M-83 15 H83',pc.linen,9)}{shape('M112 45 L140 17 V45Z',pc.linen)}</>;
    case 'megaphone': return <>{shape('M-105 -35 H-63 L82 -110 V92 L-63 25 H-105Z',base)}{shape('M-58 28 L-27 39 L-35 108 H-71Z',pc.brown)}{box(-115,-45,35,79,pc.linen)}{line('M114 -61 L142 -78 M119 -10 H150 M114 44 L142 61',pc.gold,7)}{line('M-52 -23 L65 -82',C.white,5)}</>;
    case 'banner_pole': case 'flag_stand': case 'white_flag': return <>{line('M-73 -146 V141',pc.brown,11)}{box(-113,127,82,19,pc.brown)}{shape('M-66 -134 Q-15 -159 29 -134 Q74 -109 119 -135 V17 Q74 43 29 17 Q-15 -8 -66 17Z',name==='white_flag'?pc.linen:base)}{line('M-47 -117 Q-14 -129 10 -116',C.white,5)}</>;
    case 'scales_of_justice': return <>{line('M0 -126 V121 M-120 -81 H120 M-80 126 H80',pc.brown,10)}{disc(0,-126,13,pc.gold)}{[-86,86].map(x=><g key={x}>{line(`M${x} -81 L${x-47} 20 M${x} -81 L${x+47} 20`,pc.night,4)}{shape(`M${x-52} 20 H${x+52} Q${x+45} 77 ${x} 77 Q${x-45} 77 ${x-52} 20Z`,pc.gold)}{line(`M${x-30} 32 H${x+30}`,pc.linen,5)}</g>)}</>;
    case 'law_book_stack': return <>{[-1,0,1].map((v)=><g key={v} transform={`translate(${v*8} ${v*70})`}>{box(-115,-30,230,58,v===0?pc.red:base)}{box(-88,-19,190,34,pc.linen,1)}{line('M-104 -24 V20',pc.gold,5)}</g>)}</>;
    case 'constitution_scroll': return <>{shape('M-96 -120 H89 V115 H-96Z',pc.linen)}{disc(-94,-111,19,pc.gold)}{box(-110,-130,202,29,pc.linen,13)}{box(-100,101,209,29,pc.linen,13)}{stripes(-66,-66,126,5)}{disc(47,68,21,pc.red)}{line('M40 88 L36 115 M56 88 L65 115',pc.red,8)}</>;
    case 'treaty_document': return paper(<>{line('M-67 -81 H53',base,12)}{stripes(-67,-50,120,3)}{line('M-66 38 q12 -25 23 0 q11 -26 22 -5',pc.night,4)}{disc(46,35,23,pc.gold)}</>);
    case 'signature_pen': return <g transform="rotate(35)">{box(-15,-127,30,198,base)}{shape('M-15 71 H15 L0 132Z',pc.gold)}{line('M0 112 V132',C.ink,4)}{line('M22 -105 V-35',pc.gold,7)}</g>;
    case 'red_folder': return <>{shape('M-129 -85 H-27 L-5 -106 H119 V101 H-129Z',pc.brown)}{shape('M-137 -50 H139 L115 115 H-111Z',pc.red)}{line('M-110 -32 H112',pc.linen,5)}{box(-62,3,124,51,pc.linen,2)}</>;
    case 'shredder': return <>{box(-111,-42,222,174,base)}{box(-125,-69,250,44,pc.night)}{line('M-73 -48 H73',C.ink,12)}{paper(<>{stripes(-65,-50,120,2)}</>)}<rect x={-96} y={-10} width={192} height={135} fill={base}/>{box(-71,27,142,82,pc.night)}{[-48,-24,0,24,48].map(x=><g key={x}>{line(`M${x} 36 v40 l8 18`,pc.linen,8)}</g>)}</>;
    case 'handcuffs': return <>{disc(-72,-22,57,pc.steel)}{disc(72,49,57,pc.steel)}<circle cx={-72} cy={-22} r={36} fill={C.studio} {...pInk}/><circle cx={72} cy={49} r={36} fill={C.studio} {...pInk}/>{line('M-16 -1 Q15 -27 24 9 Q33 43 18 47',pc.night,9)}</>;
    case 'police_badge': return <>{shape('M0 -130 L42 -101 L103 -104 L90 -14 Q81 77 0 128 Q-81 77 -90 -14 L-103 -104 L-42 -101Z',pc.gold)}{star(0,-8,1.6)}{line('M-54 -74 Q0 -94 54 -74',pc.linen,7)}</>;
    case 'subpoena': return paper(<>{box(-68,-93,136,43,base,1)}{stripes(-65,-20,128,2)}{disc(43,32,21,pc.red)}</>);
    case 'indictment_papers': return <>{box(-78,-113,184,256,pc.steel,1)}{paper(<>{stripes(-65,-87,115,2)}{cross(0,0,.8)}</>)}</>;
    case 'microphone_stand': return <>{line('M0 -49 V117 M0 117 L-76 143 M0 117 L76 143',pc.night,9)}{box(-30,-135,60,112,pc.steel,27)}{line('M-22 -102 H22 M-22 -81 H22 M-22 -60 H22',pc.night,5)}</>;
    case 'camera_flash': return <>{box(-99,-16,198,119,base)}{disc(4,44,42,pc.night)}{disc(4,44,25,RIG.glass)}{box(-41,-92,82,57,pc.linen)}{line('M-61 -74 L-93 -100 M61 -74 L93 -100 M0 -114 V-145',pc.gold,9)}</>;
    case 'boom_mic': return <>{line('M-126 133 L-42 -88 L112 -38',pc.night,9)}<g transform="translate(88 -45) rotate(22)">{box(-61,-24,122,48,pc.steel,23)}{line('M-36 -15 V15 M-13 -15 V15 M10 -15 V15 M33 -15 V15',pc.night,4)}</g></>;
    case 'earpiece': return <>{line('M-49 57 Q-109 -50 -33 -111 Q48 -151 76 -46 Q95 42 25 94',base,18)}{box(-8,-54,56,87,pc.night,22)}{line('M25 33 Q47 75 8 119 H-35',pc.night,9)}{disc(-40,119,13,base)}</>;
    case 'suitcase_cash': return <>{box(-133,-45,266,158,base)}{opened && box(-133,-143,266,103,pc.night)}{money(-35,-5,.52)}{money(44,24,.52)}{line('M-42 -45 V-80 H42 V-45',pc.brown,10)}{box(-134,71,268,43,base)}</>;
    case 'envelope_cash': return <>{money(0,-57,.85)}{shape('M-130 -29 H130 V114 H-130Z',pc.linen)}{shape('M-130 -29 L0 56 L130 -29',base)}{line('M-130 114 L-39 34 M130 114 L39 34',pc.brown,4)}</>;
    case 'gift_box': return <>{box(-109,-48,218,176,base)}{box(-123,opened?-119:-71,246,33,pc.red)}{box(-17,-48,34,176,pc.gold,0)}{shape(`M0 ${opened?-119:-71} C-104 ${opened?-185:-138} -88 ${opened?-77:-33} 0 ${opened?-119:-71} C104 ${opened?-185:-138} 88 ${opened?-77:-33} 0 ${opened?-119:-71}Z`,pc.gold)}</>;
    case 'golden_key': case 'key': case 'car_keys': return <g transform="rotate(-36)">{disc(0,-74,52,name==='golden_key'?pc.gold:base)}<circle cy={-74} r={21} fill={C.studio} {...pInk}/>{shape('M-12 -25 H12 V75 H49 V98 H12 V128 H-12Z',pc.gold)}{name==='car_keys' && box(31,-34,63,95,pc.night)}</g>;
    case 'sceptre': return <>{line('M0 -69 V138',pc.gold,16)}{disc(0,-91,47,pc.gold)}{disc(0,-91,23,pc.plum)}{star(0,-147,.5)}</>;
    case 'throne': return <>{box(-77,-143,154,243,pc.gold,27)}{box(-58,-117,116,148,pc.red,19)}{box(-102,49,204,55,pc.red)}{line('M-91 102 V146 M91 102 V146',pc.brown,17)}{box(-126,5,32,97,pc.gold)}{box(94,5,32,97,pc.gold)}{star(0,-76,.8)}</>;
    case 'trophy': return <>{line('M-64 -110 H-111 Q-127 -12 -57 -14 M64 -110 H111 Q127 -12 57 -14',pc.gold,13)}{shape('M-72 -131 H72 L54 -20 Q32 17 0 17 Q-32 17 -54 -20Z',pc.gold)}{box(-13,17,26,72,pc.gold)}{box(-74,89,148,42,base)}{line('M-49 -109 L-37 -48',pc.linen,8)}</>;
    case 'torch': return <>{shape('M-33 -23 H33 L15 137 H-15Z',pc.brown)}{shape('M0 -153 Q85 -100 42 -46 Q85 -26 26 7 Q-56 15 -62 -46 Q-65 -84 -22 -115 Q-28 -64 0 -60Z',pc.red)}{shape('M0 -87 Q39 -35 8 -8 Q-30 -10 -20 -50Z',pc.gold)}{box(-43,-6,86,25,pc.gold)}</>;
    case 'ballot_tally_board': return <>{box(-134,-113,268,216,base)}{[-70,0,70].map(x=><g key={x}>{line(`M${x-18} -70 V10 M${x} -70 V10 M${x+18} -70 V10 M${x-27} 4 L${x+27} -64`,pc.linen,6)}</g>)}{line('M-98 58 H95',pc.gold,9)}</>;
    case 'banknote_stack': return <>{money(10,34)}{money(5,14)}{money(0,-6)}{box(-18,-67,36,123,pc.linen,0)}</>;
    case 'coin_stack': return <>{[95,60,25,-10,-45].map(y=><g key={y}>{box(-77,y-16,154,33,pc.gold,8)}<ellipse cy={y-16} rx={77} ry={21} fill={pc.gold} {...pInk}/>{line(`M-51 ${y-18} H36`,pc.linen,4)}</g>)}</>;
    case 'coin_pile': return <>{[[-65,64],[35,82],[-1,20],[70,27],[-50,-27],[33,-41]].map(([x,y])=><g key={`${x},${y}`}>{disc(x,y,43,pc.gold)}{line(`M${x-13} ${y} H${x+13}`,pc.brown,6)}</g>)}</>;
    case 'gold_bar_stack': return <>{[[-62,69],[62,69],[0,-24]].map(([x,y])=><g key={x} transform={`translate(${x} ${y})`}>{shape('M-55 -31 H42 L63 29 H-67Z',pc.gold)}{shape('M42 -31 L63 29 H39 L20 -31Z',pc.brown)}{line('M-40 -17 H12',pc.linen,5)}</g>)}</>;
    case 'credit_card': return <>{box(-139,-83,278,166,base,17)}{box(-108,-40,48,38,pc.gold)}{line('M-98 -37 V-5 M-110 -20 H-61',pc.brown,3)}{line('M-106 38 H-67 M-45 38 H-6 M16 38 H55 M77 38 H110',pc.linen,7)}</>;
    case 'atm': return <>{box(-95,-148,190,294,base)}{box(-73,-119,146,92,pc.night)}{box(-59,-106,118,65,RIG.glass)}{box(-64,-8,67,47,pc.steel)}{line('M26 3 H68',C.ink,9)}{money(45,37,.28)}{box(-69,70,138,45,pc.night)}{line('M-46 89 H46',pc.linen,6)}</>;
    case 'cash_register': return <>{box(-121,37,242,88,base)}{shape('M-105 37 L-74 -85 H66 L106 37Z',pc.steel)}{box(-52,-111,104,48,pc.night)}{box(-38,-98,76,23,RIG.glass)}{[-1,0,1].map(i=><g key={i}>{line(`M-44 ${i*23-5} H51`,pc.night,11)}</g>)}{line('M-49 81 H49',pc.gold,8)}</>;
    case 'piggy_bank': return <>{shape('M-91 -14 Q-114 -79 -48 -100 L-40 -139 L1 -107 Q76 -117 95 -49 L132 -42 V19 L99 33 L83 97 H47 L40 66 H-41 L-51 97 H-85 L-92 46 Q-128 35 -126 4Z',pc.red)}{box(89,-41,43,62,pc.plum,9)}{line('M-33 -90 H27',C.ink,8)}{disc(67,-49,6,pc.night)}{line('M-91 -21 Q-154 -77 -134 -18',pc.red,10)}{line('M-72 -65 Q-48 -88 -17 -83',pc.linen,6)}</>;
    case 'safe': return <>{box(-118,-133,236,266,base)}{box(-91,-107,182,216,pc.night)}{opened ? <g transform={`translate(-91 0) scale(${o.state==='ajar'?.5:1} 1) translate(-90 0)`}>{box(-5,-107,101,216,pc.steel)}{disc(43,-2,26,pc.gold)}</g> : <>{box(-91,-107,182,216,pc.steel)}{disc(10,-2,40,pc.night)}{line('M10 -31 V27 M-19 -2 H39',pc.gold,7)}</>}{opened && money(0,58,.48)}</>;
    case 'vault_door': return <>{box(-137,-145,274,290,base)}{disc(0,0,117,pc.steel)}{opened ? <>{disc(0,0,94,pc.night)}<g transform="translate(-100 0) scale(.42 1)">{disc(0,0,111,pc.steel)}{disc(0,0,48,pc.gold)}</g></> : <>{disc(0,0,58,pc.night)}{line('M0 -75 V75 M-75 0 H75 M-52 -52 L52 52 M-52 52 L52 -52',pc.gold,9)}{disc(0,0,16,base)}</>}</>;
    case 'ledger': return book(pc.moss,<>{line('M-39 -82 H65 M-39 -50 H65 M-39 -18 H65 M-39 14 H65 M-39 46 H65 M13 -83 V49',pc.linen,5)}</>);
    case 'calculator': return <>{box(-88,-140,176,280,base,16)}{box(-64,-111,128,59,pc.linen)}{[-38,6,50].flatMap(x=>[-19,25,69,113].map(y=><g key={`${x},${y}`}>{box(x-13,y-16,26,26,x===50?pc.gold:pc.steel,3)}</g>))}</>;
    case 'receipt': case 'invoice': case 'pay_slip': case 'tax_form': case 'bill_pile': return <>{name==='bill_pile' && box(-77,-114,190,258,pc.steel,1)}{paper(<>{name==='receipt'?<>{disc(0,-64,29,pc.gold)}{line('M-62 -12 H62 M12 -12 V48',pc.night,5)}</>:name==='invoice'?<>{box(-65,-88,129,36,base,1)}{line('M-62 -22 H62 M0 -22 V48 M-62 12 H62',pc.night,4)}</>:name==='pay_slip'?<>{money(0,-51,.5)}{check(30,23,.55)}</>:name==='tax_form'?<>{[-67,-20,27].map(y=><g key={y}>{box(-65,y,20,20,base,1)}{line(`M-26 ${y+10} H60`,pc.night,5)}</g>)}</>:<>{cross(0,-37,1.1)}</>}</>)}</>;
    case 'mortgage_papers': return paper(<>{tinyHouse(0,-38,1.3)}{line('M-45 38 Q-27 13 -14 35 T26 35',pc.night,4)}</>);
    case 'house_for_sale_sign': return <>{line('M-108 141 V-134 H123',pc.linen,18)}{line('M-53 -132 V-79 M88 -132 V-79',pc.night,5)}{box(-78,-77,191,153,base)}{tinyHouse(18,-1,1.1)}</>;
    case 'eviction_notice': return paper(<>{tinyHouse(0,-44,1.1)}{cross(0,-40,1.2)}</>);
    case 'debt_chain': return <>{[-90,-30,30,90].map((x,i)=><g key={x} transform={`translate(${x} ${i%2?24:-24}) rotate(-25)`}>{box(-42,-26,84,52,pc.steel,24)}<rect x={-24} y={-10} width={48} height={20} rx={10} fill={C.studio} {...pInk}/></g>)}</>;
    case 'stock_ticker_board': return <>{box(-145,-81,290,162,pc.night)}{line('M-119 38 L-79 2 L-43 18 L0 -23 L37 -1 L103 -45',pc.moss,9)}{line('M-119 -48 H-73 M-49 -48 H-3 M62 47 H113',pc.gold,6)}</>;
    case 'bull_statue': return <>{box(-133,111,266,26,pc.steel)}{shape('M-99 10 Q-103 -62 -38 -64 H47 L67 -101 L112 -92 L137 -33 L104 -10 L84 27 L79 111 H44 L41 44 H-51 L-58 111 H-91Z',pc.brown)}{shape('M63 -92 Q35 -115 57 -142 Q55 -117 79 -118 L98 -105 Q124 -121 116 -141 Q145 -123 126 -94Z',pc.gold)}{line('M-97 -12 Q-144 -66 -124 -92',pc.brown,12)}{disc(104,-60,5,pc.night)}{line('M-72 -43 H17',pc.linen,5)}</>;
    case 'bear_statue': return <>{box(-132,111,264,26,pc.steel)}{disc(64,-103,25,pc.brown)}{disc(110,-88,21,pc.brown)}{shape('M-105 6 Q-110 -65 -38 -64 Q9 -77 45 -88 Q71 -131 112 -89 L141 -39 L112 -16 L88 8 L87 109 H45 L39 43 H-49 L-53 109 H-94Z',pc.brown)}{disc(112,-59,6,pc.night)}{shape('M114 -47 L141 -39 L127 -23Z',pc.night)}{line('M-78 -40 Q-40 -61 -10 -44',pc.linen,5)}</>;
    case 'graph_arrow_up': case 'graph_arrow_down': return <g transform={name==='graph_arrow_down'?'scale(1 -1)':''}>{shape('M-135 98 L-52 15 L0 45 L75 -38 L38 -69 L139 -116 L116 -9 L87 -36 L9 90 L-46 58 L-99 117Z',name==='graph_arrow_down'?pc.red:pc.moss)}{line('M-105 93 L-51 39 L0 69 L74 -17',pc.linen,5)}</g>;
    case 'bubble': return <>{disc(-15,-13,111,RIG.glass)}{line('M-91 -29 Q-86 -76 -48 -90',C.white,12)}{line('M60 67 L106 100',pc.brown,4)}{box(57,80,85,54,pc.linen)}{disc(73,95,5,pc.gold)}</>;
    case 'balloon': return <>{shape('M0 59 Q-97 38 -90 -51 Q-90 -135 0 -139 Q90 -135 90 -51 Q97 38 0 59Z',base)}{shape('M0 59 L-13 81 H13Z',base)}{line('M0 81 Q-39 110 0 145',pc.night,4)}{line('M-60 -45 Q-61 -89 -24 -105',pc.linen,7)}</>;
    case 'rocket': case 'missile': return <g transform="rotate(25)">{shape('M-35 70 V-55 Q-29 -109 0 -147 Q29 -109 35 -55 V70Z',name==='rocket'?pc.linen:pc.steel)}{shape('M-35 10 L-80 77 V113 L-35 70 M35 10 L80 77 V113 L35 70',base)}{shape('M-24 77 Q-39 117 0 151 Q39 117 24 77Z',pc.gold)}{name==='rocket'&&disc(0,-39,23,RIG.glass)}{line('M-18 -70 V31',C.white,5)}</g>;
    case 'anvil': return <>{shape('M-137 -80 H131 L86 -20 H25 L34 70 L100 98 V125 H-100 V98 L-34 70 L-24 -20 H-66Z',pc.steel)}{shape('M23 -20 H61 L34 70 H1Z',pc.night)}{line('M-99 -64 H98',C.white,6)}</>;
    case 'dynamite_stick_cartoon': return <>{box(-34,-106,68,224,pc.red,23)}{line('M0 -107 Q52 -164 76 -113',pc.brown,6)}{line('M85 -119 L106 -132 M83 -106 H113',pc.gold,6)}{box(-34,-23,68,51,pc.linen,0)}</>;
    case 'money_bag': case 'wheat_sack': return <>{shape('M-49 -134 H53 L34 -75 Q121 -25 113 74 Q103 133 0 133 Q-103 133 -113 74 Q-121 -25 -34 -75Z',name==='money_bag'?pc.moss:pc.brown)}{line('M-43 -73 H43',pc.gold,13)}{name==='money_bag'?disc(0,28,43,pc.gold):<>{line('M0 78 V-12',pc.gold,7)}{[-5,20,45].map(y=><g key={y}>{shape(`M0 ${y+10} Q-42 ${y} -37 ${y-22} Q-3 ${y-18} 0 ${y+10}Z`,pc.gold)}{shape(`M0 ${y+10} Q42 ${y} 37 ${y-22} Q3 ${y-18} 0 ${y+10}Z`,pc.gold)}</g>)}</>}{line('M-70 29 Q-91 81 -62 101',pc.linen,5)}</>;
    case 'wallet_empty': return <>{shape('M-135 -100 L0 -54 L135 -100 V109 L0 73 L-135 109Z',pc.brown)}{shape('M-116 -75 L-13 -40 V45 L-116 71Z M13 -40 L116 -75 V71 L13 45Z',pc.linen)}{line('M0 -52 V72',pc.night,5)}</>;
    case 'gas_pump': return <>{box(-90,-137,145,273,base)}{box(-71,-109,107,86,pc.linen)}{line('M-48 -66 H14',pc.night,8)}{line('M58 -74 Q129 -91 119 33 V85 Q118 118 90 113 Q66 107 72 78 V-23',pc.night,12)}{box(67,-46,27,63,pc.gold)}{box(-105,116,178,25,pc.night)}</>;
    case 'oil_barrel': return <>{box(-93,-119,186,244,base,23)}{[-81,4,88].map(y=><g key={y}>{box(-100,y,200,20,pc.night,6)}</g>)}{shape('M0 -55 Q52 9 43 41 Q22 79 -20 54 Q-60 25 0 -55Z',pc.gold)}{line('M-65 -59 V-18',pc.linen,6)}</>;
    case 'bread_loaf': return <>{shape('M-126 69 V-20 Q-144 -75 -87 -94 Q-42 -128 0 -98 Q42 -128 87 -94 Q144 -75 126 -20 V69 Q0 105 -126 69Z',pc.gold)}{shape('M-126 42 Q0 78 126 42 V69 Q0 105 -126 69Z',pc.brown)}{line('M-77 -66 L-63 -13 M-17 -78 L-3 -26 M43 -70 L57 -17',pc.linen,12)}</>;
    case 'shopping_cart': return <>{line('M-142 -109 H-112 L-75 80 H105',pc.night,9)}{shape('M-105 -70 H135 L105 45 H-81Z',base)}{line('M-65 -60 L-51 34 M-15 -60 L-7 34 M35 -60 L35 34 M85 -60 L78 34 M-95 -17 H120',pc.linen,6)}{wheels([-60,86],112,20)}</>;
    case 'price_tag': return <g transform="rotate(-20)">{shape('M-135 -55 H58 L137 0 L58 55 H-135Z',pc.gold)}{disc(71,0,12,pc.linen)}{line('M-108 -17 H21 M-108 17 H-25',pc.brown,8)}{line('M86 0 Q151 -64 157 -5',pc.brown,4)}</g>;
    case 'barcode_scanner': return <>{shape('M-91 -102 H63 L95 -35 L15 -1 L-11 118 H-58 L-43 -3 L-91 -26Z',base)}{box(-92,-104,153,43,pc.night)}{line('M-70 -84 H39',pc.red,8)}{line('M-88 -137 H80',pc.red,4)}</>;
    case 'desktop_monitor': return <>{box(-139,-119,278,184,base)}{box(-119,-99,238,140,RIG.glass)}{line('M-101 -77 H-11',C.white,6)}{box(-20,66,40,51,pc.steel)}{box(-88,116,176,23,pc.night)}</>;
    case 'server_rack': return <>{box(-98,-145,196,291,pc.night)}{[-120,-52,16,84].map(y=><g key={y}>{box(-81,y,162,52,base)}{disc(-56,y+26,8,pc.moss)}{line(`M-28 ${y+17} H55 M-28 ${y+33} H55`,pc.linen,4)}</g>)}</>;
    case 'chip': return <>{[-96,-48,0,48,96].map(v=><g key={v}>{line(`M${v} -140 V140 M-140 ${v} H140 ${v}`,pc.gold,9)}</g>)}{box(-112,-112,224,224,pc.night,12)}{box(-75,-75,150,150,base)}{line('M-49 -50 H18 V15 H51 M-49 47 H-14 V-13',pc.gold,6)}</>;
    case 'satellite': return <g transform="rotate(-25)">{box(-34,-59,68,118,pc.gold)}{box(-146,-70,103,140,base,0)}{box(43,-70,103,140,base,0)}{line('M-111 -69 V69 M-77 -69 V69 M77 -69 V69 M111 -69 V69 M-143 -23 H-45 M-143 23 H-45 M45 -23 H143 M45 23 H143',pc.linen,3)}{line('M0 -61 V-105',pc.night,6)}{shape('M-46 -121 Q0 -63 46 -121Z',pc.steel)}{line('M0 -104 L0 -147',pc.night,5)}</g>;
    case 'phone_smart': case 'tablet': return <>{box(name==='tablet'?-105:-69,-142,name==='tablet'?210:138,284,pc.night,20)}{box(name==='tablet'?-88:-54,-113,name==='tablet'?176:108,218,RIG.glass,4)}{line('M-36 -91 H28',C.white,5)}{disc(0,124,7,pc.steel)}</>;
    case 'phone_old': return <>{box(-129,-12,258,128,base,18)}{disc(0,44,47,pc.linen)}{disc(0,44,22,pc.night)}{shape('M-122 -44 Q-115 -108 0 -110 Q115 -108 122 -44 L86 -23 L58 -67 Q0 -87 -58 -67 L-86 -23Z',pc.night)}{line('M-81 -73 Q0 -104 81 -73',pc.steel,6)}</>;
    case 'radio': return <>{line('M-94 -89 L-40 -149',pc.night,7)}{box(-139,-76,278,192,base,17)}{disc(-61,20,54,pc.night)}{disc(-61,20,34,pc.steel)}{box(19,-48,94,43,pc.linen)}{disc(40,63,17,pc.gold)}{disc(96,63,17,pc.gold)}{line('M-94 -101 H83',pc.brown,10)}</>;
    case 'newspaper_stack': case 'front_page': return <>{name==='newspaper_stack'&&<>{box(-126,-81,270,217,pc.steel,1)}{box(-136,-93,270,217,pc.linen,1)}</>}{box(-141,-111,270,217,pc.linen,2)}{box(-120,-91,228,30,pc.night,0)}{box(-120,-40,100,76,base,0)}{stripes(0,-35,105,4)}{stripes(-120,60,225,2)}</>;
    case 'camera_dslr': return <>{shape('M-130 -63 H-62 L-44 -98 H39 L56 -63 H129 V105 H-130Z',base)}{disc(4,21,66,pc.night)}{disc(4,21,46,RIG.glass)}{disc(4,21,23,pc.night)}{box(-105,-42,37,23,pc.gold)}{line('M-27 -79 H26',pc.linen,5)}</>;
    case 'film_reel': return <>{disc(0,-9,115,pc.steel)}{[0,1,2,3,4].map(i=><circle key={i} cx={Math.sin(i*1.257)*66} cy={-9+Math.cos(i*1.257)*66} r={25} fill={pc.night} {...pInk}/>)}{disc(0,-9,14,pc.gold)}{line('M91 61 Q163 126 65 142',pc.night,13)}</>;
    case 'hard_drive': return <>{box(-97,-133,194,266,pc.steel)}{disc(0,-24,74,pc.linen)}{disc(0,-24,21,base)}{shape('M12 96 L66 8 L77 19 L31 113Z',pc.night)}{line('M-73 95 H-21',pc.gold,8)}</>;
    case 'wifi_sign': return <>{line('M-136 -40 Q0 -173 136 -40 M-91 8 Q0 -81 91 8 M-46 55 Q0 10 46 55',base,23)}{disc(0,105,18,base)}</>;
    case 'padlock': return <>{line(opened?'M-62 -14 V-77 Q-62 -145 9 -137 Q77 -132 66 -77':'M-62 -14 V-77 Q-62 -145 0 -145 Q62 -145 62 -77 V-14',pc.steel,19)}{box(-94,-22,188,155,base,17)}{disc(0,43,21,pc.gold)}{shape('M-9 56 H9 L15 96 H-15Z',pc.gold)}</>;
    case 'hacker_hood_silhouette': return <>{shape('M-133 127 Q-121 32 -74 15 Q-117 -61 -48 -128 Q0 -168 48 -128 Q117 -61 74 15 Q121 32 133 127Z',base)}{shape('M-55 -81 Q0 -134 55 -81 L47 10 Q0 54 -47 10Z',pc.night)}{line('M-39 65 V111 M39 65 V111',pc.linen,7)}{line('M-59 -93 Q-31 -126 -7 -126',pc.linen,5)}</>;
    case 'robot_head': return <>{line('M0 -95 V-137',pc.night,6)}{disc(0,-143,10,pc.gold)}{box(-111,-92,222,205,base,23)}{box(-139,-31,28,79,pc.steel)}{box(111,-31,28,79,pc.steel)}{disc(-48,-19,27,pc.linen)}{disc(48,-19,27,pc.linen)}{disc(-48,-19,11,pc.night)}{disc(48,-19,11,pc.night)}{box(-53,48,106,31,pc.night)}{line('M-20 50 V77 M20 50 V77',pc.linen,4)}</>;
    case 'battery': return <>{box(-94,-118,188,250,base,12)}{box(-36,-140,72,22,pc.night)}{shape('M13 -84 L-41 13 H-2 L-20 89 L48 -17 H8Z',pc.gold)}</>;
    case 'solar_panel': return <>{line('M-86 71 L-109 137 M88 71 L110 137',pc.night,8)}{shape('M-111 -106 H113 L145 79 H-145Z',base)}{line('M-68 -104 L-85 75 M-23 -104 L-29 75 M23 -104 L29 75 M68 -104 L85 75 M-121 -46 H123 M-132 14 H133',pc.linen,4)}</>;
    case 'wind_turbine': return <>{shape('M-13 -12 H13 L26 144 H-26Z',pc.steel)}{[0,120,240].map(a=><g key={a} transform={`rotate(${a} 0 -37)`}>{shape('M-8 -37 L-21 -145 L-3 -157 L13 -37Z',pc.linen)}{line('M-6 -65 L-11 -128',base,4)}</g>)}{disc(0,-37,22,base)}</>;
    case 'rifle_silhouette': return <g transform="rotate(-20)">{shape('M-147 31 L-123 -13 H-37 L-23 -29 H87 V-41 H110 V-20 H150 V-4 H47 L22 11 L14 61 H-16 L-26 12 H-75 L-112 47Z',pc.night)}{box(-80,-15,73,30,pc.brown,2)}{line('M-65 -4 H-20',pc.linen,4)}</g>;
    case 'tank_icon': return <>{box(-137,29,274,93,pc.night,44)}{wheels([-91,-30,31,92],75,26)}{shape('M-118 27 L-87 -27 H83 L116 27Z',base)}{box(-53,-69,124,47,base)}{box(64,-57,85,18,pc.night,1)}{line('M-26 -50 H42',pc.linen,5)}</>;
    case 'drone': return <>{line('M-37 -27 L-104 -91 M37 -27 L104 -91 M-37 27 L-104 91 M37 27 L104 91',pc.night,12)}{[-1,1].flatMap(x=>[-1,1].map(y=><g key={`${x},${y}`}>{disc(x*104,y*91,39,base)}{line(`M${x*104-28} ${y*91} H${x*104+28}`,pc.linen,5)}</g>))}{box(-47,-51,94,102,pc.steel,23)}{disc(0,25,16,RIG.glass)}</>;
    case 'grenade_cartoon_outline': return <>{shape('M-49 -84 Q-103 -24 -86 72 Q-62 137 0 137 Q62 137 86 72 Q103 -24 49 -84Z',pc.moss)}{box(-42,-113,84,31,pc.night)}{line('M14 -113 H58 L96 -29',pc.steel,12)}{line('M-62 -40 H62 M-79 5 H79 M-80 50 H80 M-61 95 H61 M-24 -78 V123 M24 -78 V123',pc.night,5)}{disc(-22,-134,20,pc.steel)}</>;
    case 'bunker_door': case 'door': return <>{box(-113,-149,226,298,name==='door'?pc.brown:pc.steel,2)}{box(-93,-129,186,276,opened?pc.night:base,1)}{opened?<g transform={`translate(-93 0) scale(${o.state==='ajar'?.7:.3} 1)`}>{box(0,-129,186,276,base,1)}</g>:<>{box(-72,-109,144,103,pc.linen,1)}{box(-72,14,144,109,base,1)}{disc(66,5,9,pc.gold)}</>}</>;
    case 'barbed_wire': return <>{line('M-151 -33 Q-100 -113 -48 -33 T55 -33 T155 -33 M-151 42 Q-100 119 -48 42 T55 42 T155 42',pc.steel,7)}{[-100,-25,50,125].map(x=><g key={x}>{line(`M${x-12} -46 l24 24 m-24 0 l24 -24 M${x-12} 28 l24 24 m-24 0 l24 -24`,pc.night,4)}</g>)}</>;
    case 'sandbags': return <>{[[0,-57],[-65,9],[65,9],[-101,78],[0,78],[101,78]].map(([x,y])=><g key={`${x},${y}`}>{box(x-49,y-32,98,64,pc.brown,25)}{line(`M${x-32} ${y-14} Q${x} ${y-26} ${x+29} ${y-14}`,pc.linen,4)}</g>)}</>;
    case 'radar_dish': return <>{line('M0 27 V125 M-79 132 H79',pc.night,12)}<g transform="rotate(-33)">{shape('M-111 -82 Q0 111 111 -82Z',pc.steel)}{line('M0 16 L0 -113 M-99 -74 H99',pc.night,5)}{disc(0,-119,9,base)}{line('M30 -128 Q65 -124 76 -94 M43 -152 Q101 -147 112 -100',base,5)}</g></>;
    case 'helmet': case 'hard_hat': return <>{shape('M-108 42 Q-108 -111 0 -115 Q108 -111 108 42Z',name==='hard_hat'?pc.gold:base)}{box(-131,37,262,27,name==='hard_hat'?pc.gold:pc.steel,10)}{line('M-16 -110 V33 M16 -110 V33',pc.linen,6)}{name==='helmet'&&line('M-85 65 Q0 143 85 65',pc.brown,8)}</>;
    case 'dog_tags': return <>{line('M-53 -42 Q-112 -146 0 -153 Q112 -146 53 -42',pc.night,5)}<g transform="rotate(-16)">{box(-80,-55,76,158,pc.steel,23)}{disc(-42,-31,8,pc.night)}{stripes(-64,6,40,4)}</g><g transform="rotate(18)">{box(4,-37,76,158,base,23)}{disc(42,-13,8,pc.night)}{stripes(22,24,40,4)}</g></>;
    case 'flag_coffin_silhouette': return <>{shape('M-147 -5 L-75 -67 H98 L148 -5 V75 H-147Z',pc.brown)}{shape('M-147 -5 H148 V20 H-147Z',pc.linen)}{shape('M-94 -56 H63 V75 H-94Z',base)}{line('M-75 -43 H43',pc.linen,5)}</>;
    case 'peace_dove': return <>{shape('M-131 82 L-66 18 Q-121 -16 -114 -97 Q-53 -83 -6 -18 Q-3 -104 59 -137 Q85 -79 36 -20 Q68 -42 93 -19 Q130 -15 128 11 L150 22 L121 31 Q90 94 12 76 L-53 103 L-35 69Z',pc.linen)}{disc(103,10,5,pc.night)}{line('M-84 -64 L-25 8 M30 -83 L13 -22',pc.steel,5)}{line('M129 27 L145 61',pc.moss,4)}{shape('M143 50 Q108 36 125 27 Q146 27 143 50Z',pc.moss)}</>;
    case 'olive_branch': return <>{line('M-102 139 Q-34 10 96 -135',pc.brown,8)}{[-2,-1,0,1,2].map(i=><g key={i} transform={`translate(${i*36} ${-i*48}) rotate(35)`}>{shape('M0 0 Q-85 -16 -64 -52 Q-13 -52 0 0Z',pc.moss)}{shape('M0 0 Q85 -16 64 -52 Q13 -52 0 0Z',base)}</g>)}</>;
    case 'map_table': return <>{line('M-112 45 V136 M112 45 V136',pc.brown,14)}{shape('M-113 -82 H114 L145 51 H-145Z',pc.brown)}{shape('M-89 -65 H91 L119 29 H-118Z',pc.linen)}{line('M-66 -31 L-24 -47 L15 -16 L57 -29 L92 8 M-40 -58 L-57 16 M40 -58 L22 19',base,5)}{disc(12,-17,7,pc.red)}</>;
    case 'binoculars': return <>{box(-50,-35,100,60,base)}{shape('M-99 -95 H-42 L-24 95 H-128Z M42 -95 H99 L128 95 H24Z',pc.night)}{disc(-76,86,53,base)}{disc(76,86,53,base)}{disc(-76,86,35,RIG.glass)}{disc(76,86,35,RIG.glass)}{box(-94,-110,43,29,pc.steel)}{box(51,-110,43,29,pc.steel)}</>;
    case 'house': return <>{tinyHouse(0,19,2.7)}{box(42,-93,31,63,pc.brown,0)}{box(-60,20,40,39,RIG.glass,0)}</>;
    case 'apartment_block': return <>{box(-108,-140,216,282,base,1)}{[-65,0,65].flatMap(x=>[-93,-23,47].map(y=><g key={`${x},${y}`}>{box(x-20,y-25,40,48,pc.linen,1)}</g>))}{box(-22,95,44,47,pc.night,1)}</>;
    case 'mailbox': return <>{line('M-17 42 V140',pc.brown,21)}{shape('M-131 41 V-64 Q-123 -114 -77 -114 H76 Q122 -114 122 -64 V41Z',base)}{shape('M72 -114 Q121 -114 122 -64 V41 H21 V-64 Q23 -114 72 -114Z',pc.steel)}{line('M-71 -51 V-126 H-23 V-101 H-71',pc.red,10)}{line('M51 -69 H87',pc.night,5)}</>;
    case 'bus_stop_sign': return <>{line('M0 -40 V144',pc.steel,13)}{box(-90,-143,180,181,base,14)}{box(-55,-116,110,105,pc.linen,9)}{box(-40,-99,80,42,RIG.glass,1)}{wheels([-30,30],-14,12)}{line('M-35 -35 H35',pc.night,5)}</>;
    case 'hospital_bed': case 'bed': return <>{line('M-139 -29 V126 M139 -29 V126',pc.steel,12)}{box(-136,-9,272,104,base)}{box(-119,-53,79,51,pc.linen,18)}{box(-33,-38,169,65,pc.linen,10)}{line('M-137 92 H137',pc.night,8)}{name==='hospital_bed'&&<>{line('M-108 -54 V-148 H-60',pc.steel,7)}{box(-78,-136,40,58,pc.linen)}{line('M-58 -78 V-33',base,3)}{wheels([-133,133],130,13)}</>}</>;
    case 'pill_bottle': return <>{box(-76,-82,152,210,base,23)}{box(-84,-123,168,49,pc.linen,8)}{box(-65,-10,130,82,pc.linen,0)}{line('M-18 18 L18 45',pc.red,25)}{line('M-18 18 L0 31',pc.gold,25)}</>;
    case 'syringe_icon': return <g transform="rotate(35)">{line('M0 59 V148',pc.steel,6)}{box(-27,-94,54,155,RIG.glass,1)}{box(-39,-109,78,18,pc.steel)}{line('M0 -109 V-148 M-27 -148 H27',pc.night,8)}{stripes(-20,-65,25,5)}</g>;
    case 'school_desk': return <>{line('M-109 19 V139 M109 19 V139',pc.night,12)}{box(-85,20,170,61,base)}{box(-140,-18,280,37,pc.brown)}<g transform="translate(-33 -33) rotate(-8) scale(.65 .3)">{book(pc.red)}</g>{line('M52 -37 L113 -67',pc.gold,9)}</>;
    case 'textbook': return book(base,<>{tinyHouse(11,-24,1.2)}{line('M-30 47 H62',pc.gold,8)}</>);
    case 'lunchbox': case 'lunch_pail': case 'toolbox': return <>{line('M-47 -67 V-110 H47 V-67',pc.night,10)}{box(-129,-65,258,191,base,name==='lunch_pail'?29:9)}{line('M-127 -6 H127',pc.night,5)}{box(-17,-25,34,44,pc.gold)}{name==='toolbox'?<>{line('M-73 62 H73',pc.linen,10)}</>:<>{disc(-61,61,22,pc.gold)}{disc(11,65,22,pc.red)}{line('M-65 29 l11 -16',pc.moss,6)}</>}</>;
    case 'stove': return <>{box(-117,-130,234,271,base)}{box(-96,-56,192,155,pc.night)}{box(-79,-36,158,115,RIG.glass)}{[-62,0,62].map(x=><g key={x}>{disc(x,-93,13,pc.gold)}</g>)}{line('M-45 -15 H45',pc.linen,8)}</>;
    case 'pot': return <>{line('M-90 -21 H-143 V25 H-103 M90 -21 H143 V25 H103',pc.night,10)}{shape('M-110 -38 H110 V57 Q105 123 0 123 Q-105 123 -110 57Z',base)}{box(-120,-58,240,25,pc.steel,10)}{disc(0,-77,18,pc.night)}{line('M-65 -106 Q-90 -128 -66 -152 M13 -106 Q-12 -128 13 -152',pc.linen,6)}</>;
    case 'fridge': return <>{box(-94,-148,188,296,base,13)}{line('M-91 -40 H91',pc.night,6)}{line('M-65 -115 V-67 M-65 -9 V56',pc.linen,9)}{opened && <>{box(-77,-24,154,151,pc.linen,1)}{line('M-65 20 H65 M-65 75 H65',base,6)}{box(-44,-12,38,32,pc.gold)}{box(5,38,39,35,pc.moss)}</>}</>;
    case 'sofa': return <>{box(-113,-102,226,157,base,30)}{line('M0 -83 V44',pc.linen,5)}{box(-123,23,246,80,base,16)}{box(-145,-17,44,128,pc.brown,17)}{box(101,-17,44,128,pc.brown,17)}{line('M-118 109 V142 M118 109 V142',pc.night,14)}</>;
    case 'window': return <>{box(-119,-140,238,280,pc.brown,1)}{box(-96,-116,192,232,RIG.glass,0)}{line('M0 -115 V115 M-94 0 H94',pc.linen,12)}{line('M-69 -78 L-32 -101 M31 68 L69 44',C.white,7)}</>;
    case 'clock': case 'alarm_clock': return <>{disc(0,4,112,base)}{disc(0,4,91,pc.linen)}{line('M0 -68 V-53 M0 61 V77 M-73 4 H-58 M58 4 H73 M0 4 V-43 M0 4 L49 28',pc.night,7)}{disc(0,4,8,pc.gold)}{name==='alarm_clock'&&<>{disc(-82,-99,33,pc.gold)}{disc(82,-99,33,pc.gold)}{line('M-69 95 L-85 136 M69 95 L85 136',pc.night,9)}</>}</>;
    case 'calendar_page': return <>{box(-113,-118,226,254,pc.linen,6)}{box(-113,-118,226,54,base,6)}{line('M-65 -138 V-102 M65 -138 V-102',pc.night,12)}{[-62,0,62].flatMap(x=>[-20,31,82].map(y=><g key={`${x},${y}`}>{box(x-14,y-14,28,28,pc.steel,1)}</g>))}{check(0,31,.6)}</>;
    case 'umbrella': return <>{line('M0 -139 V104 Q0 151 -42 132',pc.brown,10)}{shape('M-146 -17 Q-99 -139 0 -135 Q99 -139 146 -17 Q113 -42 77 -17 Q40 -42 0 -17 Q-40 -42 -77 -17 Q-113 -42 -146 -17Z',base)}{line('M0 -135 Q-66 -102 -77 -17 M0 -135 Q66 -102 77 -17',pc.linen,5)}</>;
    case 'work_boots': return <>{[-62,62].map((x,i)=><g key={x} transform={`translate(${x} ${i?25:-18})`}>{shape('M-40 -100 H31 V32 L58 48 Q76 64 60 89 H-51 V-2Z',pc.brown)}{box(-51,88,116,22,pc.night,3)}{line('M-21 -64 H23 M-24 -39 H23 M-27 -14 H23',pc.gold,6)}</g>)}</>;
    case 'wrench': return <g transform="rotate(28)">{shape('M-19 -29 Q-89 -59 -58 -129 L-27 -81 H25 L53 -129 Q91 -65 19 -29 V126 Q0 151 -19 126Z',pc.steel)}{disc(0,115,10,base)}{line('M-5 -8 V80',C.white,5)}</g>;
    case 'plant_pot': return <>{line('M0 31 V-125',pc.brown,7)}{shape('M0 -20 Q-123 -11 -100 -101 Q-20 -108 0 -20Z',pc.moss)}{shape('M0 -72 Q8 -151 91 -144 Q114 -62 0 -72Z',base)}{shape('M0 5 Q28 -80 113 -52 Q106 23 0 5Z',pc.moss)}{shape('M-77 25 H77 L56 139 H-56Z',pc.red)}{box(-87,13,174,29,pc.brown)}{line('M-51 56 L-43 104',pc.linen,5)}</>;
    case 'question_mark': return <>{disc(0,118,13,base)}{line('M-69 -72 Q-69 -142 10 -142 Q95 -142 95 -65 Q95 -19 28 5 Q0 17 0 53',base,30)}{line('M-48 -83 Q-43 -121 -1 -121',pc.linen,5)}</>;
    case 'exclamation': return <>{shape('M-27 -145 H27 L16 65 H-16Z',base)}{disc(0,116,20,base)}{line('M-12 -123 V16',pc.linen,5)}</>;
    case 'hearts': return <>{shape('M0 124 Q-149 14 -123 -65 Q-99 -134 -38 -100 L0 -64 L38 -100 Q99 -134 123 -65 Q149 14 0 124Z',pc.red)}{line('M-92 -43 Q-98 -85 -62 -86',pc.linen,7)}</>;
    case 'X_mark': return <>{line('M-105 -105 L105 105 M105 -105 L-105 105',pc.red,35)}{line('M-99 -102 L-40 -43',pc.linen,5)}</>;
    case 'check_mark': return <>{line('M-127 4 L-35 98 L134 -114',pc.moss,34)}{line('M-113 4 L-38 76',pc.linen,5)}</>;
    case 'lightning': return <>{shape('M26 -149 L-111 23 H-16 L-42 149 L113 -35 H17Z',pc.gold)}{line('M10 -107 L-71 7',pc.linen,5)}</>;
    case 'fire_small': return <>{shape('M-26 -151 Q73 -109 40 -34 Q76 -46 89 -88 Q144 -2 99 83 Q48 146 -34 122 Q-135 93 -113 8 Q-97 -41 -67 -58 Q-69 7 -30 14 Q0 -33 -26 -151Z',pc.red)}{shape('M0 -42 Q53 15 41 68 Q21 121 -29 98 Q-74 70 -51 26 Q-35 67 -19 35Z',pc.gold)}{line('M-80 30 Q-94 68 -64 90',pc.linen,5)}</>;
    case 'smoke_puff': return <>{shape('M-103 89 Q-154 52 -126 10 Q-147 -61 -74 -61 Q-77 -135 -7 -128 Q56 -156 79 -92 Q151 -94 134 -21 Q178 35 123 75 Q110 134 40 111 Q-21 155 -58 109 Q-88 127 -103 89Z',pc.steel)}{line('M-98 -15 Q-111 -43 -80 -46 M-49 -89 Q-25 -117 0 -100 M53 69 Q84 84 99 53',pc.linen,8)}</>;
    case 'ripple': return <>{[0,1,2].map(i=><ellipse key={i} cy={25+i*17} rx={44+i*49} ry={15+i*19} fill="none" stroke={base} strokeWidth={9}/>)}{shape('M0 -142 Q53 -72 30 -42 Q0 -17 -30 -42 Q-53 -72 0 -142Z',RIG.glass)}{line('M-13 -82 L-10 -63',C.white,5)}</>;
    default: throw new Error(`Missing T08 drawing: ${name}`);
  }
}

function packProp(name: string, options: PropOptions = {}) {
  return packArt(name,options);
}

// The lower support point in each drawing's own coordinates. Do not use a
// shared ground line: a card is much shallower than a standing machine.
const contactX: Record<string, number> = {gavel_hand:49,signature_pen:-76,golden_key:66,key:66,car_keys:66,banner_pole:-72,white_flag:-72,flag_stand:-72,boom_mic:-126,earpiece:-40,house_for_sale_sign:-108,price_tag:-99,handcuffs:72,rifle_silhouette:-90,dog_tags:40,syringe_icon:-85,umbrella:-21,wrench:-60,graph_arrow_up:-96,graph_arrow_down:135,peace_dove:-30,olive_branch:-102};
const contactRadius: Record<string, number> = {gavel_hand:24,signature_pen:19,golden_key:25,key:25,car_keys:25,boom_mic:17,earpiece:22,house_for_sale_sign:19,price_tag:39,handcuffs:36,rifle_silhouette:35,dog_tags:41,syringe_icon:17,umbrella:25,wrench:27,graph_arrow_up:37,graph_arrow_down:24,peace_dove:66,olive_branch:21};
export const PROP_CONTACT: Record<string, {x: number; y: number; rx: number}> = Object.fromEntries([
  ['gavel_hand',97,47], ['ballot_paper',132,92], ['ballot_box_slot',117,111], ['voting_booth',143,119], ['voting_machine',140,83],
  ['ID_card',89,122], ['passport',119,93], ['visa_stamp',107,101], ['oath_book',119,94], ['podium_seal',112,55],
  ['lectern_with_mics',137,57], ['nameplate',63,131], ['rosette',143,84], ['campaign_button',109,53], ['bumper_sticker',45,133],
  ['megaphone',108,49], ['banner_pole',146,44], ['scales_of_justice',126,80], ['law_book_stack',98,119], ['constitution_scroll',130,105],
  ['treaty_document',132,93], ['signature_pen',109,35], ['seal_stamp',107,101], ['red_folder',115,113], ['classified_stamp',107,101],
  ['shredder',132,110], ['handcuffs',106,91], ['police_badge',128,44], ['witness_stand_bible',119,94], ['subpoena',132,94],
  ['indictment_papers',143,95], ['microphone_stand',143,77], ['press_pass',89,124], ['camera_flash',103,98], ['boom_mic',133,65],
  ['earpiece',132,62], ['suitcase_cash',114,133], ['envelope_cash',114,129], ['gift_box',128,109], ['golden_key',110,45],
  ['sceptre',138,32], ['throne',146,99], ['medal',143,83], ['trophy',131,75], ['torch',137,25], ['ballot_tally_board',103,133],
  ['banknote_stack',94,124], ['coin_stack',112,78], ['coin_pile',125,115], ['gold_bar_stack',98,130], ['credit_card',83,138],
  ['atm',146,94], ['cash_register',125,120], ['piggy_bank',97,83], ['safe',133,118], ['vault_door',145,136],
  ['ledger',119,94], ['calculator',140,87], ['receipt',132,94], ['invoice',132,94], ['mortgage_papers',132,94],
  ['house_for_sale_sign',141,58], ['eviction_notice',132,94], ['pay_slip',132,94], ['tax_form',132,94], ['bill_pile',144,95],
  ['debt_chain',67,122], ['stock_ticker_board',81,142], ['bull_statue',137,133], ['bear_statue',137,132],
  ['graph_arrow_up',117,96], ['graph_arrow_down',116,96], ['bubble',134,98], ['balloon',145,46], ['rocket',137,75],
  ['anvil',125,100], ['dynamite_stick_cartoon',118,36], ['money_bag',133,93], ['wallet_empty',109,131], ['gas_pump',141,98],
  ['oil_barrel',125,94], ['wheat_sack',133,93], ['bread_loaf',87,122], ['shopping_cart',132,110], ['price_tag',98,109],
  ['barcode_scanner',118,48], ['desktop_monitor',139,88], ['server_rack',146,97], ['chip',140,115], ['satellite',126,118],
  ['phone_smart',142,68], ['phone_old',116,128], ['radio',116,138], ['newspaper_stack',136,134], ['front_page',106,134],
  ['tablet',142,104], ['camera_dslr',105,128], ['film_reel',142,89], ['hard_drive',133,96], ['wifi_sign',123,39],
  ['padlock',133,93], ['key',110,45], ['hacker_hood_silhouette',127,131], ['robot_head',113,110], ['battery',132,93],
  ['solar_panel',137,111], ['wind_turbine',144,29], ['rifle_silhouette',84,115], ['tank_icon',122,136], ['missile',137,75],
  ['drone',130,132], ['grenade_cartoon_outline',137,70], ['bunker_door',149,112], ['barbed_wire',81,139], ['sandbags',110,147],
  ['radar_dish',132,81], ['helmet',104,84], ['dog_tags',139,92], ['flag_coffin_silhouette',75,145], ['white_flag',146,44],
  ['peace_dove',103,99], ['olive_branch',139,69], ['map_table',136,113], ['binoculars',139,123], ['house',138,87],
  ['apartment_block',142,107], ['mailbox',140,35], ['car_keys',110,66], ['bus_stop_sign',144,33], ['hospital_bed',143,139],
  ['pill_bottle',128,75], ['syringe_icon',122,39], ['school_desk',139,110], ['textbook',119,94], ['lunchbox',126,128],
  ['stove',141,116], ['pot',123,92], ['fridge',148,93], ['sofa',142,121], ['bed',126,139], ['window',140,118],
  ['door',149,112], ['clock',116,55], ['calendar_page',136,112], ['alarm_clock',136,86], ['umbrella',137,42],
  ['work_boots',135,124], ['hard_hat',64,130], ['lunch_pail',126,128], ['toolbox',126,128], ['wrench',130,38],
  ['plant_pot',139,57], ['flag_stand',146,44], ['question_mark',131,38], ['exclamation',136,38], ['hearts',124,68],
  ['X_mark',123,113], ['check_mark',115,113], ['lightning',149,48], ['fire_small',131,103], ['smoke_puff',131,118], ['ripple',108,143],
].map(([name,y,rx])=>[name as string,{x:contactX[name as string]??0,y:y as number,rx:contactRadius[name as string]??rx as number}]));

function withoutDisplayShadow(node: React.ReactNode): React.ReactNode {
  return Children.map(node,child=>{
    if (!isValidElement<{fill?: string; children?: React.ReactNode}>(child)) return child;
    if (child.type==='ellipse' && child.props.fill?.startsWith('rgba(40,32,28,')) return null;
    return child.props.children ? cloneElement(child,undefined,withoutDisplayShadow(child.props.children)) : child;
  });
}

function legacyOpenContainer(name: string) {
  if (name === 'briefcase') return <g>{propShadow(130,143)}{box(-133,-137,266,143,pc.brown,12)}{box(-111,-115,222,100,pc.linen,4)}{line('M-45 -139 V-159 H45 V-139',pc.night,9)}{shape('M-133 8 H133 L146 130 H-146Z',pc.brown)}{shape('M-112 21 H112 L120 106 H-120Z',pc.night)}{box(-17,110,34,25,pc.gold,3)}</g>;
  return <g>{propShadow(130,143)}{shape('M-103 -36 H104 V132 H-103Z',pc.brown)}{shape('M-103 -36 L0 -78 L104 -36 L0 9Z',pc.night)}{shape('M-103 -36 L-151 -87 L-43 -128 L0 -78Z M0 -78 L48 -128 L151 -87 L104 -36Z M-103 -36 L0 9 L-45 63 L-147 19Z M0 9 L104 -36 L147 19 L45 63Z',pc.gold)}{line('M-90 -37 L-134 -80 M13 -78 L48 -113',pc.linen,5)}</g>;
}

// Recolour explicitly requested variants, including old drawings with fixed fills.
// Luminance retains the light/shade steps; no filter is emitted for legacy defaults.
const toneMatrix = (tone: 'warn' | 'neutral') => {
  const rgb = (hex: string) => [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  const target = rgb(tone==='warn'?pc.red:pc.steel);
  const dark = rgb(C.ink);
  return target.map((v,i)=>{
    const gain = (v-dark[i])/.75;
    return `${gain*.2126} ${gain*.7152} ${gain*.0722} 0 ${dark[i]}`;
  }).join(' ')+' 0 0 0 1 0';
};

export const Prop: React.FC<{name: string} & PropOptions> = ({name, label, stack, ...options}) => {
  const toneId = useId().replace(/:/g,'');
  const draw = PROPS[name];
  if (!draw) throw new Error(`Unknown prop "${name}". Add it to engine/src/history/props.tsx. Known: ${Object.keys(PROPS).join(', ')}`);
  const count = Math.max(1,Math.min(8,Math.round(stack ?? 1)));
  const tinted = options.tone === 'warn' || options.tone === 'neutral';
  const contact = PROP_CONTACT[name];
  return <>{tinted && <defs><filter id={toneId} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={toneMatrix(options.tone as 'warn'|'neutral')}/></filter></defs>}
    <g filter={tinted?`url(#${toneId})`:undefined}>
      {contact && !options.held && <ellipse cx={contact.x} cy={contact.y+4} rx={contact.rx} ry={9} fill="rgba(40,32,28,0.18)"/>}
      {Array.from({length:count},(_,i)=>{
        const art = openState(options) && (name==='briefcase'||name==='moving_box')?legacyOpenContainer(name):draw(options);
        return <g key={i} transform={count===1?undefined:`translate(${(count-1-i)*7} ${(count-1-i)*-12})`}>{options.held?withoutDisplayShadow(art):art}</g>;
      })}
    </g>
    {label && <g transform="translate(0 193)"><rect x={-Math.min(170,label.length*8+16)} y={-24} width={Math.min(340,label.length*16+32)} height={45} rx={14} fill={pc.linen} {...pInk}/><text textAnchor="middle" y={8} fill={C.ink} fontFamily={FONT} fontSize={25} textLength={label.length>20?308:undefined} lengthAdjust="spacingAndGlyphs">{label}</text></g>}</>;
};
