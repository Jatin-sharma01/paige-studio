import type {Shot} from './types';

// T13 checks for picture treatments. Pure functions: beats.ts and cli/historyBeats.ts call them; nothing here changes a shot.
type Any = Record<string, any>;
const exhibitsOf = (s: Shot) => ((s as Any).exhibits ?? []) as Any[];
const where = (i: number, j: number, f: string) => `shot ${i + 1} field exhibits[${j}].${f}`;
const MIN_WIDTH = 1280; // below this a full-frame picture is soft at 1920 wide
const unit = (v: unknown) => typeof v === 'number' && v >= 0 && v <= 1;
const boxOk = (b: unknown) => Array.isArray(b) && b.length === 4 && b.every(unit) && b[2] > 0 && b[3] > 0 && b[0] + b[2] <= 1.0001 && b[1] + b[3] <= 1.0001;

// every picture file a shot names: file, files[], items[].file (terrain files are maps, not pictures)
export const picturesOf = (s: Shot): string[] => {
  const out: string[] = [];
  const sh = s as Any;
  if (sh.template === 'card' && typeof sh.file === 'string') out.push(sh.file);
  for (const e of exhibitsOf(s)) {
    if (typeof e.file === 'string') out.push(e.file);
    for (const f of e.files ?? []) if (typeof f === 'string') out.push(f);
    for (const it of e.items ?? []) if (typeof it?.file === 'string') out.push(it.file);
  }
  return out;
};

export const treatmentWarnings = (shots: readonly Shot[]): string[] => {
  const w: string[] = [];
  const seen = new Map<string, number>(); // pictures named by `files` arrays (B02 for the new field; `file` is checked in authoring.ts)
  const filesOf = (e: Any) => (Array.isArray(e.files) ? (e.files as string[]) : e.file ? [e.file as string] : []);
  shots.forEach((s, i) => {
    const sh = s as Any;
    if (sh.template === 'card' && sh.kind === 'photo') {
      const rate = sh.push;
      if (rate !== undefined && (typeof rate !== 'number' || rate < 0.01 || rate > 0.025)) w.push(`shot ${i + 1} field push: ${rate} is outside 0.01 to 0.025 (1 to 2.5% a second); it will be clamped`);
    }
    exhibitsOf(s).forEach((e, j) => {
      if (e.kind !== 'picture' && e.kind !== 'clip') return;
      const f = filesOf(e), look = e.look ?? 'plain';
      const need = look === 'stack' ? [3, 6] : look === 'contact' ? [2, 6] : look === 'compare' || look === 'wipe' ? [2, 2] : [1, 1];
      if (e.kind === 'clip') {
        if (!e.file) w.push(`${where(i, j, 'file')}: a clip needs a file`);
        else if (!/\.(mp4|webm|mov)$/i.test(e.file)) w.push(`${where(i, j, 'file')}: ${e.file} is not a video file (mp4, webm, mov)`);
        if (e.from !== undefined && e.to !== undefined && e.to <= e.from) w.push(`${where(i, j, 'to')}: ${e.to} is not after from ${e.from}`);
        if (e.volume !== undefined && (e.volume < 0 || e.volume > 1)) w.push(`${where(i, j, 'volume')}: ${e.volume} is outside 0 to 1`);
        if (['stack', 'contact', 'compare', 'wipe'].includes(look)) w.push(`${where(i, j, 'look')}: a clip is one video; "${look}" needs several pictures, so it draws plain`);
      } else {
        const multi = ['stack', 'contact', 'compare', 'wipe'].includes(look);
        if (f.length < need[0] || f.length > need[1]) w.push(`${where(i, j, multi ? 'files' : 'file')}: look "${look}" needs ${need[0] === need[1] ? need[0] : need[0] + ' to ' + need[1]} picture(s), found ${f.length}`);
        if (look === 'contact' && e.pick !== undefined && !(e.pick >= 0 && e.pick < f.length)) w.push(`${where(i, j, 'pick')}: ${e.pick} is not one of the ${f.length} pictures`);
        if (e.focus !== undefined && !boxOk(e.focus)) w.push(`${where(i, j, 'focus')}: must be [x, y, w, h] as fractions of the picture, inside 0 to 1`);
        for (const [k, m] of (e.marks ?? []).entries()) {
          if (m.kind === 'arrow' && !(Array.isArray(m.from) && Array.isArray(m.to) && [...m.from, ...m.to].every(unit))) w.push(`${where(i, j, `marks[${k}]`)}: arrow from/to must be [x, y] fractions inside 0 to 1`);
          else if (m.kind === 'pin' && !(Array.isArray(m.point) && m.point.every(unit))) w.push(`${where(i, j, `marks[${k}].point`)}: must be [x, y] fractions inside 0 to 1`);
          else if (['circle', 'highlight', 'blur', 'magnifier'].includes(m.kind) && !boxOk(m.box)) w.push(`${where(i, j, `marks[${k}].box`)}: ${m.kind} box must be [x, y, w, h] fractions inside 0 to 1`);
        }
        if (Array.isArray(e.labels) && e.labels.length > 2) w.push(`${where(i, j, 'labels')}: only the first two labels are used`);
        // B02 for `files`
        for (const p of Array.isArray(e.files) ? (e.files as string[]) : []) {
          if (seen.has(p)) w.push(`${where(i, j, 'files')}: B02 duplicate picture ${p}; first used in shot ${seen.get(p)}`);
          else seen.set(p, i + 1);
        }
        const dup = f.filter((p, k) => f.indexOf(p) !== k);
        if (dup.length) w.push(`${where(i, j, 'files')}: B02 the same picture twice in one exhibit (${dup[0]})`);
      }
    });
  });
  return w;
};

// Image size from the file header (PNG, JPEG, GIF). No dependency.
export const imageSize = (b: Uint8Array): {w: number; h: number} | undefined => {
  if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50) return {w: ((b[16] << 24) | (b[17] << 16) | (b[18] << 8) | b[19]) >>> 0, h: ((b[20] << 24) | (b[21] << 16) | (b[22] << 8) | b[23]) >>> 0};
  if (b.length > 10 && b[0] === 0x47 && b[1] === 0x49) return {w: b[6] | (b[7] << 8), h: b[8] | (b[9] << 8)};
  if (b[0] === 0xff && b[1] === 0xd8) {
    let p = 2;
    while (p + 9 < b.length) {
      if (b[p] !== 0xff) {
        p++;
        continue;
      }
      const m = b[p + 1];
      if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01 || m === 0xff) {
        p += m === 0xff ? 1 : 2;
        continue;
      }
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return {h: (b[p + 5] << 8) | b[p + 6], w: (b[p + 7] << 8) | b[p + 8]};
      p += 2 + ((b[p + 2] << 8) | b[p + 3]);
    }
  }
  return undefined;
};

// Needs picture sizes, so the CLI calls it with a reader. Full-frame pictures under 1280 px wide warn; a pan across the short edge warns.
export const sizeWarnings = (shots: readonly Shot[], sizeOf: (file: string) => {w: number; h: number} | undefined): string[] => {
  const w: string[] = [];
  shots.forEach((s, i) => {
    const sh = s as Any;
    if (sh.template === 'card' && ['photo', 'dated'].includes(sh.kind) && typeof sh.file === 'string') {
      const d = sizeOf(sh.file);
      if (d && d.w < MIN_WIDTH) w.push(`shot ${i + 1} field file: ${sh.file} is ${d.w} px wide; a full-frame picture should be at least ${MIN_WIDTH}`);
      if (d && sh.pan) {
        const horizontal = sh.pan === 'left' || sh.pan === 'right';
        if (horizontal !== d.w >= d.h) w.push(`shot ${i + 1} field pan: "${sh.pan}" runs across the short edge of ${sh.file} (${d.w}x${d.h}); pan along the long edge`);
      }
    }
    exhibitsOf(s).forEach((e, j) => {
      if (e.kind === 'picture' && e.focus && boxOk(e.focus) && e.file) {
        const d = sizeOf(e.file);
        if (d && d.w * e.focus[2] < 640) w.push(`shot ${i + 1} field exhibits[${j}].focus: the cropped region of ${e.file} is only ${Math.round(d.w * e.focus[2])} px wide; it will look soft`);
      }
    });
  });
  return w;
};

export type CreditRow = {file: string; source?: string; licence?: string; credit?: string};
// credits.json: every picture the episode uses, with source and licence from assets/index.json, for the upload description.
export const collectCredits = (shots: readonly Shot[], ledger: (file: string) => {source?: string; license?: string; credit?: string} | undefined): {credits: CreditRow[]; missing: string[]} => {
  const files = [...new Set(shots.flatMap(picturesOf))];
  const credits = files.map((file) => {
    const l = ledger(file);
    return {file, source: l?.source, licence: l?.license, credit: l?.credit || undefined};
  });
  return {credits, missing: credits.filter((c) => !c.source || !c.licence).map((c) => c.file)};
};
