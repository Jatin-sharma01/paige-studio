import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {Card} from '../src/history/Card';
import {DocumentArt, DOC_TYPES, type DocSpec} from '../src/history/Documents';
import {TagLayer, type Mark, type Tag} from '../src/history/Lettering';
import type {MediaSpec} from '../src/history/MediaMocks';
import {Scene} from '../src/history/Scene';
import {Studio} from '../src/history/Studio';
import {MOTIFS, type TextCard} from '../src/history/TextCards';
import {C, FONT, TYPE} from '../src/history/theme';

// T12 proof, one still per frame. All names, quotes, cases and figures are invented to test the lettering.
export const tags: Tag[] = [
  {at: 0, kind: 'lower_third', name: 'Sample Name', office: 'minister of sample affairs', x: 80, y: 120},
  {at: 0, kind: 'speech', text: 'we had no choice', x: 1120, y: 180}, {at: 0, kind: 'thought', text: 'who pays for this?', x: 1600, y: 200, tail: 'right'},
  {at: 0, kind: 'shout', text: 'sold out!', x: 420, y: 480}, {at: 0, kind: 'sticky', text: 'ask where the money went', x: 960, y: 520}, {at: 0, kind: 'location', text: 'Sample City', x: 1840, y: 420},
  {at: 0, kind: 'number', text: '$700', label: 'sample: per household', x: 1500, y: 620}, {at: 0, kind: 'source', text: 'sample ledger, page 4', x: 80, y: 1040},
];
export const marks: Mark[] = [{at: 0, kind: 'underline', x: 420, y: 850, w: 420}, {at: 0, kind: 'circle', x: 960, y: 830, w: 360, h: 120}, {at: 0, kind: 'strike', x: 1500, y: 830, w: 380}, {at: 0, kind: 'arrow', x: 1500, y: 700, from: [1180, 920], tone: 'blue'}];
export const cards: TextCard[] = [
  {type: 'quote', text: 'A sample sentence that somebody is recorded as having said, kept under twenty-five words.', author: 'Sample Speaker', role: 'sample office', date: 'sample year', look: 'pack:senator'},
  {type: 'stat', value: '7 in 10', label: 'sample: households that felt it', sub: 'sample data', picture: {prop: 'house', count: 7, of: 10}},
  {type: 'definition', term: 'bailout', kind: 'noun', meaning: 'Money given to a failing firm so that it does not collapse and take others down with it.'},
  {type: 'question', text: 'so who paid for it?'},
  {type: 'then_now', then: {title: 'then', lines: ['loans were easy', 'rules were loose', 'prices only rose']}, now: {title: 'now', lines: ['loans are hard', 'rules are tight', 'prices can fall']}},
  {type: 'list', title: 'three things had to happen', items: ['the vote passes', 'the money arrives', 'the banks lend again']},
  {type: 'breaking', headline: 'sample bank collapses overnight', ticker: 'sample ticker line   •   another sample line   •   markets react in this sample   •   '},
  {type: 'docket', court: 'sample district court', caseNo: 'No. 00-cv-0000', parties: ['SAMPLE STATE,', 'SAMPLE BANK, INC.'], lines: ['COMPLAINT FOR SAMPLE RELIEF', 'Filed: sample date'], stamp: 'filed'},
  {type: 'ledger', title: 'sample account, year one', rows: [{label: 'taxes collected', amount: '1,200', tone: 'green'}, {label: 'army', amount: '-700', tone: 'red'}, {label: 'grain dole', amount: '-380', tone: 'red'}, {label: 'interest', amount: '-260', tone: 'red'}], total: {label: 'shortfall', amount: '-140'}},
];
const body = ['This is a sample line of the text.', 'The engine writes none of it.', 'Every line comes from the beat', 'sheet, word for word, and the', 'highlighted words are exact.'];
export const docs: DocSpec[] = DOC_TYPES.map((type) => ({type, heading: {letter: 'Dear Sir', treaty: 'Treaty of Sample', decree: 'By Decree', contract: 'LOAN AGREEMENT', ledger_page: 'ACCOUNTS', court_filing: 'MOTION TO DISMISS', bill: 'A BILL', memo: 'MEMORANDUM', receipt: 'RECEIPT', report_cover: 'Sample Report'}[type],
  meta: type === 'memo' ? ['TO: sample office', 'FROM: sample desk', 'DATE: sample date'] : type === 'court_filing' ? ['Case No. 00-cv-0000'] : type === 'receipt' ? ['No. 0001'] : undefined,
  lines: type === 'receipt' ? ['bread      2.00', 'fuel      30.00', 'rent     900.00', 'TOTAL    932.00'] : type === 'report_cover' ? ['prepared for the sample', 'committee', '', 'sample year'] : body, aged: ['treaty', 'decree', 'letter', 'ledger_page'].includes(type), torn: type === 'receipt' || type === 'letter'}));
const states = (d: DocSpec): DocSpec[] => [d, {...d, highlights: [{line: 1, from: 1, to: 3, at: 0}, {line: d.lines.length - 1, at: 0}], redactions: d.type === 'memo' || d.type === 'court_filing' ? [{line: 2, from: 3, to: 6, label: true, at: 0}] : undefined},
  {...d, stamps: [{text: ({letter: 'RECEIVED', treaty: 'APPROVED', decree: 'APPROVED', contract: 'VOID', ledger_page: 'PAID', court_filing: 'DENIED', bill: 'APPROVED', memo: 'CLASSIFIED', receipt: 'PAID', report_cover: 'CLASSIFIED'} as const)[d.type], at: 0, x: d.type === 'receipt' ? 60 : undefined}], signature: ['letter', 'treaty', 'decree', 'contract', 'memo'].includes(d.type) ? {name: 'Sample Signer', at: 0} : undefined}];
export const media: MediaSpec[] = [
  {type: 'tv_news', kicker: 'sample news', chyron: 'sample bank fails; state weighs rescue', ticker: 'sample ticker   •   more sample text   •   ', look: 'pack:anchor'},
  {type: 'phone_post', name: 'Sample Person', handle: '@sample', text: 'they saved the banks and not the homes', look: 'pack:activist', stats: ['12k replies', '80k shares']},
  {type: 'thread', title: 'sample chat', messages: [{text: 'did the vote pass?'}, {me: true, text: 'no. 228 to 205 in this sample'}, {text: 'what happens now'}, {me: true, text: 'they try again friday'}]},
  {type: 'front_page', paper: 'The Sample Times', headline: 'sample vote fails, markets fall', sub: 'a sample line under the headline', dateline: 'sample date'},
  {type: 'video_call', speaking: 1, people: [{look: 'pack:central_banker', name: 'central banker'}, {look: 'pack:cabinet_minister', name: 'minister'}, {look: 'pack:banker', name: 'banker'}, {look: 'pack:regulator', name: 'regulator'}]},
  {type: 'post', name: 'Sample Person', handle: '@sample', text: 'a longer sample post that wraps over two lines to show the fitting', look: 'pack:columnist', stats: ['3k replies', '9k shares', '40k likes']},
  {type: 'search', query: 'what is a sample bailout', results: ['Sample result one', 'Sample result two', 'Sample result three']},
  {type: 'podcast', title: 'the sample hour', host: 'with a sample host', look: 'pack:columnist'},
];
const facts = MOTIFS.filter((m) => m !== 'none');
const Frame = () => {
  const f = useCurrentFrame(), T = 20;
  if (f === 0) return <AbsoluteFill style={{background: '#8f9aa6'}}><TagLayer tags={tags} marks={marks} t={T} /><svg width={1920} height={1080} style={{position: 'absolute'}}>{['underline', 'circle', 'strike'].map((s, i) => <text key={s} x={420 + i * 540} y={845} textAnchor="middle" fontFamily={FONT} fontSize={TYPE.title} fill={C.ink}>{s}</text>)}</svg></AbsoluteFill>;
  if (f <= cards.length) return <Card shot={{template: 'card', kind: 'text', card: cards[f - 1], dur: T}} t={T - 1} id={`c${f}`} />;
  const g = f - cards.length - 1;
  if (g < facts.length) return <Card shot={{template: 'card', kind: 'fact', text: `${facts[g]} motif`, sub: 'sample fact card', motif: facts[g], dur: T}} t={T - 1} id={`f${g}`} />;
  const d = g - facts.length;
  if (d < docs.length) return <AbsoluteFill style={{background: '#6b5a48'}}><svg width={1920} height={1080}>{states(docs[d]).map((doc, i) => <DocumentArt key={i} doc={doc} t={T} id={`d${d}${i}`} x={330 + i * 630} y={540} scale={0.62} />)}</svg></AbsoluteFill>;
  const m = d - docs.length;
  if (m < media.length) return <Card shot={{template: 'card', kind: 'media', media: media[m], dur: T}} t={T - 1} id={`m${m}`} />;
  const h = m - media.length;
  if (h === 0) return <AbsoluteFill><Scene shot={{template: 'scene', dur: 8, set: {kind: 'press_briefing_room'}, actors: [{look: 'pack:press_secretary', x: 1100, pose: 'point'}]} as never} t={4} id="h" /><TagLayer t={4} tags={[{at: 0.5, kind: 'lower_third', name: 'Sample Name', office: 'sample office'}, {at: 0.8, kind: 'location', text: 'Sample City'}, {at: 1, kind: 'source', text: 'sample transcript'}]} /></AbsoluteFill>;
  if (h === 1) return <Card shot={{template: 'card', kind: 'document', dur: T, doc: {...docs[7], lines: ['The plan was approved without', 'a vote of the full board. The', 'sum paid to the sample firm', 'was not disclosed at the time.'], highlights: [{line: 0, from: 3, to: 4}, {line: 1, from: 0, to: 2}], redactions: [{line: 2, from: 3, to: 5, label: true}], stamps: [{text: 'CLASSIFIED'}], signature: {name: 'Sample Signer'}}}} t={T - 1} id="hd" />;
  return <Studio shot={{template: 'studio', dur: T, exhibits: [{kind: 'diagram', title: 'sample seats', chart: {type: 'seats', majority: 218, parts: [{label: 'Party A', value: 212}, {label: 'Party B', value: 187}, {label: 'Others', value: 36}]}}]}} t={T - 1} id="hs" />;
};
export const FRAMES = 1 + cards.length + facts.length + docs.length + media.length + 3;
registerRoot(() => <Composition id="LetteringT12" component={Frame} width={1920} height={1080} fps={30} durationInFrames={FRAMES} />);
