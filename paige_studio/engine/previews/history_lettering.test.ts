import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {DocumentArt, DOC_TYPES, docFit, STAMPS, type DocSpec} from '../src/history/Documents';
import {fit, rolled, TagLayer, textWidth, wrap, type Tag} from '../src/history/Lettering';
import {MediaArt, MEDIA_TYPES} from '../src/history/MediaMocks';
import {TextCardArt, TEXT_CARDS} from '../src/history/TextCards';
import {contrast, docWarnings, mediaWarnings, tagWarnings, textCardWarnings} from '../src/history/textChecks';
import {C, LETTER, TYPE} from '../src/history/theme';
import {cards, docs, marks, media, tags} from './history_lettering';

const svg = (node: React.ReactElement) => renderToStaticMarkup(createElement('svg', null, node));
const clean = (out: string, name: string) => { assert.doesNotMatch(out, /NaN|undefined|Infinity/, name); };

test('every tag, card, document and device draws at the start, middle and end', () => {
  assert.deepEqual(cards.map((c) => c.type), [...TEXT_CARDS]);
  assert.deepEqual(docs.map((d) => d.type), [...DOC_TYPES]);
  assert.deepEqual(media.map((m) => m.type), [...MEDIA_TYPES]);
  for (const t of [0, 0.9, 30]) {
    clean(renderToStaticMarkup(createElement(TagLayer, {tags, marks, t})), `tags at ${t}`);
    cards.forEach((card) => clean(svg(createElement(TextCardArt, {card, t, id: 'c'})), `${card.type} at ${t}`));
    docs.forEach((doc) => clean(svg(createElement(DocumentArt, {doc: {...doc, highlights: [{line: 0}], redactions: [{line: 1, from: 0, to: 1, label: true}], stamps: STAMPS.map((text) => ({text})), signature: {name: 'A Signer'}}, t, id: 'd'})), `${doc.type} at ${t}`));
    media.forEach((m) => clean(svg(createElement(MediaArt, {media: m, t, id: 'm'})), `${m.type} at ${t}`));
  }
});

test('the samples are clean', () => {
  assert.deepEqual(tagWarnings(tags, marks, 20, 'shot 1'), []);
  cards.forEach((c) => assert.deepEqual(textCardWarnings(c, 'shot 1'), [], c.type));
  docs.forEach((d) => assert.deepEqual(docWarnings(d, 'shot 1'), [], d.type));
  media.forEach((m) => assert.deepEqual(mediaWarnings(m, 'shot 1'), [], m.type));
});

test('text shrinks by at most a quarter, then is flagged', () => {
  assert.deepEqual(fit('short', 1000, 48), {size: 48, over: false});
  const tight = fit('x'.repeat(50), 1000, 48); // needs 1128 px
  assert.ok(!tight.over && tight.size < 48 && tight.size >= 36);
  const tooLong = fit('x'.repeat(80), 1000, 48);
  assert.ok(tooLong.over && tooLong.size === 36);
  assert.equal(textWidth('abcd', 100, 'mono'), 240);
  assert.deepEqual(wrap('one two three four', textWidth('one two', 40) + 1, 40), ['one two', 'three', 'four']);
  assert.equal(rolled('$1,200', 0.5), '$600');
  assert.equal(rolled('7 in 10', 1), '7 in 10');
  assert.equal(rolled('-140', 1), '-140');
});

test('planted mistakes: text over text, off frame, too long, wrong ranges', () => {
  const two: Tag[] = [{at: 0, kind: 'lower_third', name: 'A Name', office: 'office', x: 100, y: 880}, {at: 1, kind: 'number', text: '$700', x: 260, y: 930}];
  assert.ok(tagWarnings(two, [], 5, 'shot 3').some((w) => w.startsWith('shot 3') && w.includes('covers')));
  assert.deepEqual(tagWarnings([two[0], {...two[1], at: 2, until: 3}, {...two[0], at: 3.5}], [], 5, 'shot 3').filter((w) => w.includes('number')).length, 1);
  assert.ok(tagWarnings([{at: 0, kind: 'location', text: 'a very long place name', x: 200, y: 50}], [], 5, 's')[0].includes('leaves the frame'));
  assert.ok(tagWarnings([], [{at: 9, kind: 'circle', x: 3000, y: 10}], 5, 's').length === 2);
  assert.ok(textCardWarnings({type: 'quote', text: Array(30).fill('word').join(' '), author: 'x'}, 's')[0].includes('30 words'));
  assert.ok(textCardWarnings({type: 'list', items: ['a', 'b']}, 's')[0].includes('2 items'));
  assert.ok(textCardWarnings({type: 'stat', value: '9', label: 'x', picture: {prop: 'house', count: 12, of: 10}}, 's')[0].includes('outside'));
  const doc: DocSpec = {type: 'memo', lines: ['one two three']};
  assert.ok(docWarnings({...doc, highlights: [{line: 4}]}, 's')[0].includes('names line 4'));
  assert.ok(docWarnings({...doc, redactions: [{line: 0, from: 2, to: 9}]}, 's')[0].includes('outside line 0'));
  assert.ok(docWarnings({...doc, lines: ['x'.repeat(70)]}, 's')[0].includes('does not fit'));
  assert.ok(docWarnings({...doc, stamps: [{text: 'SECRET' as never}]}, 's')[0].includes('not one of'));
  assert.ok(docFit({...doc, lines: ['x'.repeat(40)]}).size < 42 && !docFit({...doc, lines: ['x'.repeat(40)]}).over);
  assert.ok(mediaWarnings({type: 'video_call', people: [{look: 'pack:nobody', name: 'x'}], speaking: 3}, 's').length === 2);
});

test('nothing is lettered under 28 px and fixed label colours pass 4.5 contrast', () => {
  assert.ok(Math.min(...Object.values(TYPE)) >= 28);
  for (const [fg, bg, name] of [[C.white, LETTER.plate, 'lower third'], [C.ink, C.white, 'bubble'], [C.ink, LETTER.shout, 'shout'], [C.ink, LETTER.sticky, 'sticky'], [C.ink, LETTER.paper, 'document'], [C.ink, LETTER.paperAged, 'aged document'], [C.white, LETTER.news, 'breaking kicker'], [C.white, LETTER.newsDark, 'ticker'], [C.white, LETTER.bubbleMe, 'message'], [C.white, LETTER.cardDark, 'dark card'], [C.ink, LETTER.highlight, 'highlight']] as const)
    assert.ok(contrast(fg, bg) >= 4.5, `${name}: ${contrast(fg, bg).toFixed(2)}`);
});
