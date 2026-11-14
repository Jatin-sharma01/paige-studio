import {CAST} from './Cast';
import {CAST_PACK} from './castPack';
import {docFit, STAMPS, type DocSpec} from './Documents';
import {textWidth, type Mark, type Tag} from './Lettering';
import type {MediaSpec} from './MediaMocks';
import {quoteWords, type TextCard} from './TextCards';
import {TYPE} from './theme';

// Plain-word warnings for the lettering layer (T12): tags, marks, text cards, documents and media mocks.
// Pure, so `npm run beats` and the tests can both call it. Frame is 1920 x 1080.
const W = 1920, H = 1080;
const known = (look?: string) => !look || (look.startsWith('pack:') ? Object.hasOwn(CAST_PACK, look.slice(5)) : Object.hasOwn(CAST, look));
type Box = {name: string; x0: number; y0: number; x1: number; y1: number; from: number; to: number};
const hit = (a: Box, b: Box) => a.from < b.to && b.from < a.to && a.x0 < b.x1 - 6 && b.x0 < a.x1 - 6 && a.y0 < b.y1 - 6 && b.y0 < a.y1 - 6;

// WCAG contrast ratio of two #rrggbb colours. 4.5 is the floor for text.
export const contrast = (a: string, b: string) => { const lum = (hex: string) => { const [r, g, bl] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

// The box a tag takes on screen, for the text-over-text and off-frame checks.
export const tagBox = (tag: Tag, dur: number): Box => {
  const span = {from: tag.at, to: tag.until ?? dur};
  switch (tag.kind) {
    case 'lower_third': { const x = tag.x ?? 110, y = tag.y ?? 880, w = Math.max(textWidth(tag.name, TYPE.title), textWidth(tag.office ?? '', TYPE.label)) + 90; return {name: `lower third "${tag.name}"`, x0: x, y0: y, x1: x + w, y1: y + (tag.office ? 136 : 92), ...span}; }
    case 'speech': case 'thought': case 'shout': { const x = tag.x ?? W / 2, y = tag.y ?? 240, w = Math.min(560, textWidth(tag.text, TYPE.body)) + 90, h = Math.ceil(textWidth(tag.text, TYPE.body) / 560) * 60 + 60; return {name: `${tag.kind} "${tag.text}"`, x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2, ...span}; }
    case 'sticky': { const x = tag.x ?? 1560, y = tag.y ?? 300; return {name: `sticky "${tag.text}"`, x0: x - 150, y0: y - 150, x1: x + 150, y1: y + 150, ...span}; }
    case 'location': { const x = tag.x ?? 1810, y = tag.y ?? 50, w = textWidth(tag.text, TYPE.label) + 96; return {name: `location "${tag.text}"`, x0: x - w, y0: y - 26, x1: x, y1: y + 30, ...span}; }
    case 'number': { const x = tag.x ?? W / 2, y = tag.y ?? 200, w = Math.max(textWidth(tag.text, TYPE.display), textWidth(tag.label ?? '', TYPE.label)) + 80; return {name: `number "${tag.text}"`, x0: x - w / 2, y0: y - 80, x1: x + w / 2, y1: y + (tag.label ? 96 : 50), ...span}; }
    case 'source': { const x = tag.x ?? 30, y = tag.y ?? H - 30, w = textWidth(`Source: ${tag.text}`, TYPE.small, 'small') + 28; return {name: `source "${tag.text}"`, x0: x, y0: y - 32, x1: x + w, y1: y + 12, ...span}; }
  }
};

export function tagWarnings(tags: Tag[] | undefined, marks: Mark[] | undefined, dur: number, where: string): string[] {
  const out: string[] = [], boxes = (tags ?? []).map((tag) => tagBox(tag, dur));
  boxes.forEach((b, i) => {
    if (b.x0 < 0 || b.y0 < 0 || b.x1 > W || b.y1 > H) out.push(`${where}: ${b.name} leaves the frame`);
    if (b.from >= dur) out.push(`${where}: ${b.name} starts after the shot ends`);
    for (const c of boxes.slice(i + 1)) if (hit(b, c)) out.push(`${where}: ${b.name} covers ${c.name}`);
  });
  (tags ?? []).forEach((tag) => { if ((tag.kind === 'speech' || tag.kind === 'thought' || tag.kind === 'shout') && tag.text.split(/\s+/).length > 12) out.push(`${where}: ${tag.kind} "${tag.text.slice(0, 24)}..." is over 12 words`); if (tag.kind === 'sticky' && tag.text.length > 60) out.push(`${where}: sticky note is over 60 letters and will be cut`); });
  (marks ?? []).forEach((m, i) => { if (m.x < 0 || m.x > W || m.y < 0 || m.y > H) out.push(`${where}: marks[${i}] is outside the frame`); if (m.at >= dur) out.push(`${where}: marks[${i}] starts after the shot ends`); });
  return out;
}

export function textCardWarnings(c: TextCard, where: string): string[] {
  const out: string[] = [], say = (s: string) => out.push(`${where}: ${c.type} card ${s}`);
  switch (c.type) {
    case 'quote': if (quoteWords(c.text) > 25) say(`quote is ${quoteWords(c.text)} words; 25 is the most`); if (!c.author) say('needs an author'); if (!known(c.look)) say(`look "${c.look}" is not in the cast`); break;
    case 'stat': if (!c.picture) say('needs a picture: a number is never shown bare'); else { if (c.picture.count < 0 || (c.picture.of !== undefined && c.picture.count > c.picture.of)) say('picture count is outside 0 to "of"'); if ((c.picture.of ?? c.picture.count) > 100) say('pictures more than 100 items; only 100 are drawn'); } break;
    case 'definition': if (c.meaning.split(/[.!?]\s/).filter(Boolean).length > 1) say('meaning should be one sentence'); if (textWidth(c.meaning, TYPE.body) > 1300 * 4) say('meaning is too long for the card'); break;
    case 'question': if (textWidth(c.text, 110) > 1300 * 3) say('is too long for three lines'); break;
    case 'then_now': for (const [side, s] of [['then', c.then], ['now', c.now]] as const) { if (s.lines.length > 5) say(`"${side}" has more than five lines`); s.lines.forEach((l) => { if (textWidth(l, 64) * 0.75 > 820) say(`"${side}" line "${l.slice(0, 20)}..." does not fit`); }); } break;
    case 'list': if (c.items.length < 3 || c.items.length > 5) say(`has ${c.items.length} items; use 3 to 5`); c.items.forEach((l) => { if (textWidth(l, TYPE.title) * 0.75 > 1300) say(`item "${l.slice(0, 20)}..." does not fit`); }); break;
    case 'breaking': if (textWidth(c.headline, 120, 'small') > 1500 * 2) say('headline is too long for two lines'); break;
    case 'docket': if (!c.parties[0] || !c.parties[1]) say('needs two parties'); break;
    case 'ledger': if (c.rows.length + (c.total ? 1 : 0) > 8) say('has more than eight rows'); break;
  }
  return out;
}

export function docWarnings(d: DocSpec, where: string): string[] {
  const out: string[] = [], say = (s: string) => out.push(`${where}: ${d.type} document ${s}`);
  if (!d.lines.length) say('has no lines');
  if (docFit(d).over) say('does not fit the page even at 75% size: shorten the lines or use fewer of them');
  const range = (list: {line: number; from?: number; to?: number}[] | undefined, field: string) => (list ?? []).forEach((r, i) => { const line = d.lines[r.line]; if (line === undefined) return say(`${field}[${i}] names line ${r.line}, but there are ${d.lines.length} lines`); const n = line.trim().split(/\s+/).length; if ((r.from ?? 0) >= n || (r.to ?? 0) >= n || (r.to !== undefined && r.from !== undefined && r.to < r.from)) say(`${field}[${i}] names words outside line ${r.line}`); });
  range(d.highlights, 'highlights'); range(d.redactions, 'redactions');
  (d.stamps ?? []).forEach((s, i) => { if (!(STAMPS as readonly string[]).includes(s.text)) say(`stamps[${i}] "${s.text}" is not one of ${STAMPS.join(', ')}`); });
  return out;
}

export function mediaWarnings(m: MediaSpec, where: string): string[] {
  const out: string[] = [], say = (s: string) => out.push(`${where}: ${m.type} ${s}`);
  switch (m.type) {
    case 'tv_news': if (textWidth(m.chyron, TYPE.title) * 0.75 > 1330) say('chyron does not fit'); if (!known(m.look)) say(`look "${m.look}" is not in the cast`); break;
    case 'phone_post': case 'post': if (!known(m.look)) say(`look "${m.look}" is not in the cast`); if (m.text.split(/\s+/).length > (m.type === 'post' ? 40 : 24)) say('text is too long for the screen'); break;
    case 'thread': if (m.messages.length > 6) say('has more than six messages'); break;
    case 'front_page': if (textWidth(m.headline, 96, 'serif') > 1100 * 3) say('headline is too long for three lines'); break;
    case 'video_call': if (m.people.length < 1 || m.people.length > 6) say('needs 1 to 6 people'); m.people.forEach((p, i) => { if (!known(p.look)) say(`people[${i}] look "${p.look}" is not in the cast`); }); if (m.speaking !== undefined && m.speaking >= m.people.length) say('speaking names a person who is not there'); break;
    case 'search': if ((m.results ?? []).length > 3) say('shows at most three results'); break;
    case 'podcast': if (!known(m.look)) say(`look "${m.look}" is not in the cast`); break;
  }
  return out;
}
