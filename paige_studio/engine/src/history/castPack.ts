import type {CastRecipe, RigBuild, RigSkin} from './Cast';
import {RIG} from './theme';
export type CastEra = 'ancient' | 'medieval' | 'early_modern' | '1800s' | '1900s' | 'modern';
export type CastUse = import('./standins').StandinUse & {skin?: 'light' | 'tan' | 'brown' | 'dark'; build?: RigBuild; variant?: 'base' | 'female' | 'alternate'; occurrence?: number};
export type CastEntry = {era: CastEra; recipe: CastRecipe; item?: string; offhand?: string; alternate: Partial<CastRecipe>; female: Partial<CastRecipe>};
const c = RIG.costume;
const feminineHair: Record<NonNullable<CastRecipe['hair']>, NonNullable<CastRecipe['hair']>> = {bald:'bob',receding:'bun',comb_over:'braids',bob:'ponytail',long:'bun',bun:'bob',afro:'afro',braids:'curly',curly:'braids',slicked:'bob',buzz:'short_back_sides',ponytail:'long',short_back_sides:'ponytail',wavy:'wavy',cap_hair:'bob',grey:'grey'};
const alternateHair: Record<NonNullable<CastRecipe['hair']>, NonNullable<CastRecipe['hair']>> = {bald:'receding',receding:'short_back_sides',comb_over:'bald',bob:'curly',long:'braids',bun:'ponytail',afro:'wavy',braids:'bob',curly:'afro',slicked:'comb_over',buzz:'cap_hair',ponytail:'bun',short_back_sides:'wavy',wavy:'long',cap_hair:'buzz',grey:'receding'};
const entry = (era: CastEra, recipe: CastRecipe, item?: string): CastEntry => ({era, recipe, item,
 alternate: {hair:alternateHair[recipe.hair ?? 'bald'], head:recipe.head === 'wide' ? 'round' : 'wide', ...(recipe.hair === 'grey' ? {hairColour:RIG.grey} : {})},
 female: {hair:feminineHair[recipe.hair ?? 'bald'], beard:'none', head:recipe.head === 'child' ? 'child' : recipe.head === 'round' ? 'narrow' : 'round'},
});
// Fictional role costumes. Era is a compatibility tag, not a sourced uniform claim.
export const CAST_PACK: Record<string, CastEntry> = {
  head_of_state_modern: entry('modern', {build:'average', height:'average', head:'round', hair:'short_back_sides', skin:'fair', garment:'suit_jacket', colour:c.night, accessories:['tie'], pose:'holding_front', hand:'grip'}, 'briefcase'),
  head_of_state_formal: entry('modern', {build:'slim', height:'tall', head:'long', hair:'slicked', skin:'tan', garment:'long_coat', colour:c.plum, accessories:['sash'], pose:'holding_front', hand:'grip'}, 'constitution_scroll'),
  first_lady_or_spouse: entry('modern', {build:'broad', height:'average', head:'round', hair:'bun', skin:'brown', garment:'dress', colour:c.blue, accessories:['scarf'], pose:'holding_front', hand:'grip'}, 'red_folder'),
  vice_president: entry('modern', {build:'average', height:'short', head:'wide', hair:'grey', skin:'deep', garment:'suit_jacket', colour:c.teal, accessories:['tie'], pose:'holding_front', hand:'grip'}, 'red_folder'),
  cabinet_minister: entry('modern', {build:'slim', height:'average', head:'narrow', hair:'bob', skin:'warm', garment:'suit_jacket', colour:c.plum, accessories:['name_badge'], pose:'holding_front', hand:'grip'}, 'red_folder'),
  senator: entry('modern', {build:'broad', height:'tall', head:'wide', hair:'receding', skin:'olive', garment:'suit_jacket', colour:c.night, accessories:['tie'], pose:'holding_front', hand:'grip'}, 'constitution_scroll'),
  congressman: entry('modern', {build:'average', height:'average', head:'round', hair:'curly', skin:'copper', garment:'suit_jacket', colour:c.blue, accessories:['name_badge'], pose:'holding_front', hand:'grip'}, 'red_folder'),
  congresswoman: entry('modern', {build:'slim', height:'short', head:'narrow', hair:'braids', skin:'ebony', garment:'suit_jacket', colour:c.plum, accessories:['name_badge'], pose:'holding_front', hand:'grip'}, 'red_folder'),
  mayor: entry('modern', {build:'broad', height:'average', head:'round', hair:'bob', skin:'fair', garment:'long_coat', colour:c.teal, accessories:['sash'], pose:'holding_front', hand:'grip'}, 'golden_key'),
  governor: entry('modern', {build:'average', height:'tall', head:'square_jaw', hair:'comb_over', skin:'tan', garment:'suit_jacket', colour:c.brown, accessories:['tie'], pose:'holding_front', hand:'grip'}, 'signature_pen'),
  civil_servant: entry('modern', {build:'slim', height:'average', head:'long', hair:'short_back_sides', skin:'brown', garment:'vest', colour:c.blue, accessories:['lanyard'], pose:'holding_front', hand:'grip'}, 'ledger'),
  aide_with_folder: entry('modern', {build:'broad', height:'short', head:'narrow', hair:'ponytail', skin:'deep', garment:'suit_jacket', colour:c.moss, accessories:['lanyard'], pose:'holding_front', hand:'grip'}, 'red_folder'),
  press_secretary: entry('modern', {build:'average', height:'average', head:'round', hair:'bun', skin:'warm', garment:'suit_jacket', colour:c.blue, accessories:['name_badge'], pose:'holding_front', hand:'grip'}, 'microphone'),
  spin_doctor: entry('modern', {build:'slim', height:'tall', head:'narrow', hair:'slicked', skin:'olive', garment:'suit_jacket', colour:c.plum, accessories:['tie'], pose:'holding_front', hand:'grip'}, 'phone_smart'),
  lobbyist: entry('modern', {build:'broad', height:'average', head:'wide', hair:'wavy', skin:'copper', garment:'long_coat', colour:c.brown, accessories:['bow_tie'], pose:'holding_front', hand:'grip'}, 'briefcase'),
  diplomat: entry('modern', {build:'average', height:'short', head:'long', hair:'bob', skin:'ebony', garment:'suit_jacket', colour:c.teal, accessories:['scarf'], pose:'holding_front', hand:'grip'}, 'passport'),
  ambassador: entry('modern', {build:'slim', height:'average', head:'wide', hair:'grey', skin:'fair', garment:'long_coat', colour:c.night, accessories:['sash'], pose:'holding_front', hand:'grip'}, 'treaty_document'),
  spy_in_trench_coat: entry('modern', {build:'broad', height:'tall', head:'narrow', hair:'short_back_sides', skin:'tan', garment:'long_coat', colour:c.brown, accessories:['scarf'], hat:'press_hat', pose:'holding_front', hand:'grip'}, 'red_folder'),
  secret_service: entry('modern', {build:'average', height:'average', head:'square_jaw', hair:'buzz', skin:'brown', garment:'suit_jacket', colour:c.night, accessories:['earpiece'], pose:'holding_front', hand:'grip'}, 'ID_card'),
  bodyguard: entry('modern', {height:'short', head:'wide', hair:'bald', skin:'deep', garment:'suit_jacket', colour:c.night, accessories:['earpiece'], build:'broad'}),
  intelligence_officer: entry('modern', {build:'broad', height:'average', head:'long', hair:'bun', skin:'warm', garment:'vest', colour:c.moss, accessories:['lanyard'], pose:'holding_front', hand:'grip'}, 'red_folder'),
  judge: entry('modern', {build:'average', height:'tall', head:'wide', hair:'grey', skin:'olive', garment:'robe', colour:c.night, pose:'holding_front', hand:'grip'}, 'gavel_hand'),
  supreme_court_justice: entry('modern', {build:'slim', height:'average', head:'round', hair:'bob', skin:'copper', garment:'robe', colour:c.plum, accessories:['scarf'], pose:'holding_front', hand:'grip'}, 'law_book_stack'),
  prosecutor: entry('modern', {build:'broad', height:'short', head:'square_jaw', hair:'slicked', skin:'ebony', garment:'suit_jacket', colour:c.blue, accessories:['tie'], pose:'holding_front', hand:'grip'}, 'indictment_papers'),
  defence_lawyer: entry('modern', {build:'average', height:'average', head:'narrow', hair:'bun', skin:'fair', garment:'suit_jacket', colour:c.teal, accessories:['scarf'], pose:'holding_front', hand:'grip'}, 'briefcase'),
  juror: entry('modern', {build:'slim', height:'tall', head:'round', hair:'curly', skin:'tan', garment:'shirt', colour:c.gold, accessories:['name_badge'], pose:'holding_front', hand:'grip'}, 'ID_card'),
  bailiff: entry('modern', {build:'broad', height:'average', head:'square_jaw', hair:'buzz', skin:'brown', garment:'uniform', colour:c.night, accessories:['name_badge'], pose:'holding_front', hand:'grip'}, 'police_badge'),
  court_clerk: entry('modern', {build:'average', height:'short', head:'long', hair:'bob', skin:'deep', garment:'vest', colour:c.plum, accessories:['lanyard'], pose:'holding_front', hand:'grip'}, 'ledger'),
  police_officer: entry('modern', {build:'slim', height:'average', head:'wide', hair:'short_back_sides', skin:'warm', garment:'uniform', colour:c.blue, accessories:['name_badge'], hat:'military_cap', pose:'holding_front', hand:'grip'}, 'police_badge'),
  detective: entry('modern', {build:'broad', height:'tall', head:'narrow', hair:'wavy', skin:'olive', garment:'long_coat', colour:c.brown, accessories:['tie'], hat:'press_hat', pose:'holding_front', hand:'grip'}, 'red_folder'),
  prisoner: entry('modern', {build:'average', height:'average', head:'round', hair:'cap_hair', skin:'copper', garment:'shirt', colour:c.moss}),
  whistleblower: entry('modern', {build:'slim', height:'short', head:'long', hair:'ponytail', skin:'ebony', garment:'hoodie', colour:c.teal, pose:'holding_front', hand:'grip'}, 'red_folder'),
  anchor: entry('modern', {build:'broad', height:'average', head:'round', hair:'bob', skin:'fair', garment:'suit_jacket', colour:c.blue, accessories:['earpiece'], pose:'holding_front', hand:'grip'}, 'microphone'),
  field_reporter: entry('modern', {build:'average', height:'tall', head:'narrow', hair:'curly', skin:'tan', garment:'long_coat', colour:c.gold, accessories:['lanyard'], pose:'holding_front', hand:'grip'}, 'microphone'),
  cameraman: entry('modern', {build:'slim', height:'average', head:'square_jaw', hair:'buzz', skin:'brown', garment:'vest', colour:c.moss, accessories:['lanyard'], hat:'cap', pose:'holding_front', hand:'grip'}, 'camera_dslr'),
  photographer: entry('modern', {build:'broad', height:'short', head:'long', hair:'ponytail', skin:'deep', garment:'vest', colour:c.brown, accessories:['scarf'], pose:'holding_front', hand:'grip'}, 'camera_dslr'),
  columnist: entry('modern', {build:'average', height:'average', head:'wide', hair:'grey', skin:'warm', garment:'shirt', colour:c.plum, glasses:'round', pose:'holding_front', hand:'grip'}, 'newspaper_stack'),
  editor: entry('modern', {build:'slim', height:'tall', head:'round', hair:'receding', skin:'olive', garment:'vest', colour:c.night, accessories:['bow_tie'], pose:'holding_front', hand:'grip'}, 'signature_pen'),
  influencer_with_phone: entry('modern', {build:'broad', height:'average', head:'round', hair:'bun', skin:'copper', garment:'hoodie', colour:c.red, pose:'holding_front', hand:'grip'}, 'phone_smart'),
  pollster_clipboard: entry('modern', {build:'average', height:'short', head:'narrow', hair:'braids', skin:'ebony', garment:'shirt', colour:c.teal, accessories:['lanyard'], pose:'holding_front', hand:'grip'}, 'ledger'),
  banker: entry('modern', {build:'slim', height:'average', head:'long', hair:'slicked', skin:'fair', garment:'suit_jacket', colour:c.night, accessories:['tie'], pose:'holding_front', hand:'grip'}, 'briefcase'),
  ceo: entry('modern', {build:'broad', height:'tall', head:'square_jaw', hair:'bob', skin:'tan', garment:'suit_jacket', colour:c.plum, accessories:['name_badge'], pose:'holding_front', hand:'grip'}, 'phone_smart'),
  trader_with_phones: {...entry('modern', {build:'average', height:'average', head:'narrow', hair:'curly', skin:'brown', garment:'vest', colour:c.blue, accessories:['earpiece'], pose:'shrug', hand:'grip'}, 'phone_smart'), offhand:'phone_old'},
  accountant: entry('modern', {build:'slim', height:'short', head:'round', hair:'comb_over', skin:'deep', garment:'vest', colour:c.moss, accessories:['tie'], glasses:'round', pose:'holding_front', hand:'grip'}, 'calculator'),
  regulator: entry('modern', {build:'broad', height:'average', head:'wide', hair:'grey', skin:'warm', garment:'suit_jacket', colour:c.teal, accessories:['lanyard'], glasses:'round', pose:'holding_front', hand:'grip'}, 'red_folder'),
  central_banker: entry('modern', {build:'average', height:'tall', head:'long', hair:'bald', skin:'olive', garment:'suit_jacket', colour:c.night, accessories:['bow_tie'], glasses:'round', pose:'holding_front', hand:'grip'}, 'ledger'),
  hedge_fund_manager: entry('modern', {build:'slim', height:'average', head:'square_jaw', hair:'slicked', skin:'copper', garment:'vest', colour:c.plum, accessories:['tie'], pose:'holding_front', hand:'grip'}, 'phone_smart'),
  investor: entry('modern', {build:'broad', height:'short', head:'round', hair:'bun', skin:'ebony', garment:'long_coat', colour:c.blue, accessories:['scarf'], pose:'holding_front', hand:'grip'}, 'cheque'),
  tycoon_old_money: entry('modern', {build:'average', height:'average', head:'wide', hair:'grey', skin:'fair', garment:'long_coat', colour:c.brown, accessories:['bow_tie'], hat:'tophat', beard:'moustache', pose:'holding_front', hand:'grip'}, 'briefcase'),
  entrepreneur_hoodie: entry('modern', {build:'slim', height:'tall', head:'round', hair:'afro', skin:'tan', garment:'hoodie', colour:c.teal, pose:'holding_front', hand:'grip'}, 'laptop'),
  auditor: entry('modern', {build:'broad', height:'average', head:'narrow', hair:'short_back_sides', skin:'brown', garment:'vest', colour:c.blue, accessories:['lanyard'], pose:'holding_front', hand:'grip'}, 'ledger'),
  tax_collector: entry('modern', {build:'average', height:'short', head:'long', hair:'receding', skin:'deep', garment:'suit_jacket', colour:c.moss, accessories:['tie'], pose:'holding_front', hand:'grip'}, 'tax_form'),
  shopkeeper: entry('modern', {build:'slim', height:'average', head:'wide', hair:'bob', skin:'warm', garment:'apron', colour:c.gold, accessories:['name_badge'], pose:'holding_front', hand:'grip'}, 'bread_loaf'),
  landlord: entry('modern', {build:'broad', height:'tall', head:'wide', hair:'bald', skin:'olive', garment:'vest', colour:c.brown, pose:'holding_front', hand:'grip'}, 'key'),
  tenant: entry('modern', {build:'average', height:'average', head:'round', hair:'braids', skin:'copper', garment:'shirt', colour:c.plum, pose:'holding_front', hand:'grip'}, 'envelope_cash'),
  voter_young: entry('modern', {build:'slim', height:'short', head:'round', hair:'afro', skin:'ebony', garment:'hoodie', colour:c.blue, pose:'holding_front', hand:'grip'}, 'ballot_paper'),
  voter_old: entry('modern', {build:'broad', height:'average', head:'wide', hair:'grey', skin:'fair', garment:'long_coat', colour:c.moss, accessories:['scarf'], ageMarks:true, pose:'holding_front', hand:'grip'}, 'ballot_paper'),
  worker_blue_collar: entry('modern', {build:'average', height:'tall', head:'square_jaw', hair:'buzz', skin:'tan', garment:'overalls', colour:c.teal, hat:'hardhat', pose:'holding_front', hand:'grip'}, 'toolbox'),
  farmer: entry('modern', {build:'slim', height:'average', head:'wide', hair:'cap_hair', skin:'brown', garment:'overalls', colour:c.moss, hat:'cap', pose:'holding_front', hand:'grip'}, 'wheat_sack'),
  miner: entry('modern', {build:'broad', height:'short', head:'square_jaw', hair:'buzz', skin:'deep', garment:'overalls', colour:c.night, hat:'hardhat', pose:'holding_front', hand:'grip'}, 'toolbox'),
  nurse: entry('modern', {build:'average', height:'average', head:'round', hair:'bun', skin:'warm', garment:'shirt', colour:c.teal, accessories:['name_badge'], pose:'holding_front', hand:'grip'}, 'red_folder'),
  doctor: entry('modern', {build:'slim', height:'tall', head:'long', hair:'bob', skin:'olive', garment:'lab_coat', colour:c.linen, accessories:['name_badge'], pose:'holding_front', hand:'grip'}, 'red_folder'),
  teacher: entry('modern', {build:'broad', height:'average', head:'round', hair:'curly', skin:'copper', garment:'long_coat', colour:c.plum, glasses:'round', pose:'holding_front', hand:'grip'}, 'textbook'),
  student: entry('modern', {build:'average', head:'child', hair:'braids', skin:'ebony', garment:'hoodie', colour:c.gold, height:'short', pose:'holding_front', hand:'grip'}, 'textbook'),
  retiree: entry('modern', {build:'slim', height:'average', head:'wide', hair:'grey', skin:'fair', garment:'vest', colour:c.brown, accessories:['scarf'], glasses:'round', ageMarks:true, pose:'holding_front', hand:'grip'}, 'newspaper_stack'),
  immigrant_family_parent: entry('modern', {build:'broad', height:'tall', head:'round', hair:'ponytail', skin:'tan', garment:'long_coat', colour:c.blue, accessories:['scarf'], pose:'holding_front', hand:'grip'}, 'passport'),
  child: entry('modern', {build:'average', head:'child', hair:'bun', skin:'brown', garment:'hoodie', colour:c.red, height:'child', pose:'holding_front', hand:'grip'}, 'lunchbox'),
  protester: entry('modern', {build:'slim', height:'short', head:'round', hair:'afro', skin:'deep', garment:'shirt', colour:c.gold, pose:'holding_front', hand:'grip'}, 'banner_pole'),
  activist: entry('modern', {build:'broad', height:'average', head:'narrow', hair:'braids', skin:'warm', garment:'vest', colour:c.teal, accessories:['name_badge'], pose:'holding_front', hand:'grip'}, 'megaphone'),
  union_leader: entry('modern', {build:'average', height:'tall', head:'wide', hair:'curly', skin:'olive', garment:'overalls', colour:c.blue, accessories:['name_badge'], pose:'holding_front', hand:'grip'}, 'megaphone'),
  veteran: entry('modern', {build:'slim', height:'average', head:'square_jaw', hair:'grey', skin:'copper', garment:'long_coat', colour:c.moss, accessories:['medal_bar'], ageMarks:true, pose:'holding_front', hand:'grip'}, 'medal'),
  unemployed: entry('modern', {build:'broad', height:'short', head:'round', hair:'short_back_sides', skin:'ebony', garment:'shirt', colour:c.blue, pose:'holding_front', hand:'grip'}, 'red_folder'),
  general_modern: entry('modern', {build:'average', height:'average', head:'square_jaw', hair:'grey', skin:'fair', garment:'uniform', colour:c.moss, accessories:['medal_bar'], hat:'military_cap', pose:'holding_front', hand:'grip'}, 'binoculars'),
  soldier_modern: entry('modern', {build:'slim', height:'tall', head:'square_jaw', hair:'buzz', skin:'tan', garment:'uniform', colour:c.moss, hat:'helmet', pose:'holding_front', hand:'grip'}, 'binoculars'),
  soldier_ww1: entry('1900s', {build:'broad', height:'average', head:'long', hair:'short_back_sides', skin:'brown', garment:'uniform', colour:c.brown, hat:'helmet', pose:'holding_front', hand:'grip'}, 'binoculars'),
  soldier_ww2: entry('1900s', {build:'average', height:'short', head:'round', hair:'cap_hair', skin:'deep', garment:'uniform', colour:c.moss, hat:'helmet', pose:'holding_front', hand:'grip'}, 'binoculars'),
  officer_dress: entry('modern', {build:'slim', height:'average', head:'long', hair:'slicked', skin:'warm', garment:'uniform', colour:c.night, accessories:['sash'], hat:'military_cap', pose:'holding_front', hand:'grip'}, 'medal'),
  rebel_fighter: entry('modern', {build:'broad', height:'tall', head:'square_jaw', hair:'curly', skin:'olive', garment:'shirt', colour:c.moss, accessories:['scarf'], pose:'holding_front', hand:'grip'}, 'binoculars'),
  king_medieval: entry('medieval', {build:'average', height:'average', head:'wide', hair:'grey', skin:'copper', garment:'robe', colour:c.plum, accessories:['sash'], hat:'crown', beard:'moustache', pose:'holding_front', hand:'grip'}, 'sceptre'),
  queen: entry('medieval', {build:'slim', height:'short', head:'round', hair:'long', skin:'ebony', garment:'dress', colour:c.blue, accessories:['sash'], hat:'crown', pose:'holding_front', hand:'grip'}, 'sceptre'),
  noble_court: entry('medieval', {build:'broad', height:'average', head:'long', hair:'wavy', skin:'fair', garment:'long_coat', colour:c.teal, accessories:['scarf'], pose:'holding_front', hand:'grip'}, 'constitution_scroll'),
  courtier: entry('medieval', {build:'average', height:'tall', head:'narrow', hair:'bob', skin:'tan', garment:'robe', colour:c.red, accessories:['sash'], pose:'holding_front', hand:'grip'}, 'constitution_scroll'),
  herald: entry('medieval', {build:'slim', height:'average', head:'round', hair:'curly', skin:'brown', garment:'long_coat', colour:c.gold, accessories:['sash'], pose:'holding_front', hand:'grip'}, 'constitution_scroll'),
  executioner_ceremonial_robe: entry('medieval', {build:'broad', height:'short', head:'wide', hair:'bald', skin:'deep', garment:'robe', colour:c.night}),
  pope_or_bishop: entry('medieval', {build:'average', height:'average', head:'long', hair:'grey', skin:'warm', garment:'robe', colour:c.linen, accessories:['sash'], hat:'mitre', pose:'holding_front', hand:'grip'}, 'oath_book'),
  dictator_uniform: entry('modern', {build:'slim', height:'tall', head:'square_jaw', hair:'slicked', skin:'olive', garment:'uniform', colour:c.night, accessories:['sash','medal_bar'], hat:'military_cap', pose:'holding_front', hand:'grip'}, 'medal'),
  revolutionary: entry('1800s', {build:'broad', height:'average', head:'narrow', hair:'curly', skin:'copper', garment:'long_coat', colour:c.red, accessories:['scarf'], hat:'beanie', pose:'holding_front', hand:'grip'}, 'constitution_scroll'),
  scribe: entry('ancient', {build:'average', height:'short', head:'long', hair:'bob', skin:'ebony', garment:'robe', colour:c.linen, pose:'holding_front', hand:'grip'}, 'constitution_scroll'),
  merchant: entry('early_modern', {build:'slim', height:'average', head:'wide', hair:'receding', skin:'fair', garment:'robe', colour:c.teal, accessories:['scarf'], hat:'turban', beard:'moustache', pose:'holding_front', hand:'grip'}, 'money_bag'),
};
export const CAST_SKINS: Record<NonNullable<CastUse['skin']>, RigSkin> = {light:'fair', tan:'tan', brown:'brown', dark:'ebony'};
export function packEntry(name: string): CastEntry | undefined { return CAST_PACK[name.replace(/^pack:/, '')]; }
export function packRecipe(name: string, use: CastUse = {}): CastRecipe | undefined {
  const row = packEntry(name); if (!row) return undefined;
  const r: CastRecipe = {...row.recipe, ...(use.variant === 'female' ? row.female : use.variant === 'alternate' ? row.alternate : {})};
  const n = Math.max(0, Math.floor(use.occurrence ?? 0));
  if (n) {
    const hair = ['short_back_sides','bob','curly','braids','wavy','bun','afro'] as const;
    r.hair = hair[(n - 1) % hair.length];
    const colors = [c.blue,c.teal,c.plum,c.gold,c.moss,c.red,c.brown];
    if (r.garment !== 'uniform') r.colour = colors[(n - 1) % colors.length];
  }
  if (use.skin) r.skin = CAST_SKINS[use.skin];
  if (use.build) r.build = use.build;
  return r;
}
