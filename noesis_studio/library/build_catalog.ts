// npm run catalog: writes library/CATALOG.md from the JSON files in library/,
// so agents read one page to pick names, and the page never goes stale.
import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {PAINT} from '../engine/src/paint/palette';
import {ENUMS} from '../rules/check/fields';

const LIB = dirname(fileURLToPath(import.meta.url));
const read = (f: string) => JSON.parse(readFileSync(join(LIB, f), 'utf8'));
const entries = (o: Record<string, unknown>) => Object.entries(o).filter(([k]) => !k.startsWith('_')) as [string, Record<string, unknown>][];
const cell = (v: unknown) => (v === undefined || v === '' ? '' : String(v).replace(/\|/g, '\\|').replace(/\n/g, ' '));
const table = (head: string[], rows: unknown[][]) =>
  [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`)].join('\n');

const poses = read('poses.json');
const looks = read('looks.json');
const props = read('props.json');
const objects = read('objects.json');
const gestures = read('gestures.json');
const faces = read('faces.json');
const themes = readdirSync(join(LIB, 'themes'))
  .filter((f) => f.endsWith('.json'))
  .map((f) => [f.slice(0, -5), read(`themes/${f}`)] as [string, Record<string, unknown>]);
const templates = readdirSync(join(LIB, 'templates'))
  .filter((f) => f.endsWith('.json'))
  .map((f) => read(`templates/${f}`) as Record<string, unknown>)
  .sort((a, b) => String(a.layout).localeCompare(String(b.layout)) || String(a.name).localeCompare(String(b.name)));

const lookDesc = (l: Record<string, unknown>) => {
  const look = (l.look ?? {}) as Record<string, unknown>;
  return [look.hat, look.hair && `${look.hair} hair`, look.outfit, ...((look.face as string[]) ?? []), look.scarf && 'scarf'].filter(Boolean).join(', ');
};
const face = (f?: Record<string, string>) => (f ? [f.mouth, f.eyes, f.brows && f.brows !== 'none' ? `${f.brows} brows` : ''].filter(Boolean).join(', ') : '');

const md = `# Noesis Studio catalog

Every name you can use in \`scenes.json\`, with what it is for. Generated from \`library/\` by \`npm run catalog\`; don't edit this file by hand, edit the JSON and run the command again.

Use only these names. The checker (L01) rejects anything else and suggests the nearest real name.

## Templates (${templates.length})

Start every scene from one of these. Copy its \`scene\`, fill every \`{{SLOT}}\`, set \`template\` to its name. The JSON files are in \`library/templates/\`.

${templates
  .map((t) => {
    const fill = Object.entries((t.fill ?? {}) as Record<string, string>)
      .map(([k, v]) => `\`${k}\` ${v}`)
      .join('; ');
    return `### ${t.name} (${t.layout})
${t.description}

- **Use:** ${t.use}
- **Avoid:** ${t.avoid || '-'}
- **Feel:** ${t.feel ?? '-'} · **Length:** ${t.length ?? '-'}
- **Slots:** ${fill || 'none'}`;
  })
  .join('\n\n')}

## Themes (${themes.length})

Pick one per video (propose it in plan.md; the owner approves). A scene can switch theme, e.g. \`"theme": "whiteboard"\` for an explainer moment. Override parts with \`{"base": "parchment", "accent": "#8b1e1e"}\`.

${table(
  ['Theme', 'Look', 'Use for'],
  themes.map(([n, t]) => [`\`${n}\``, t.description, t.use]),
)}

## Poses (${entries(poses).length})

\`"pose": "explain"\` on a character, or in a key: \`{"at": 2, "pose": "point"}\`. Each pose sets a face; keys can change one face part.

${table(
  ['Pose', 'Emotion', 'Face', 'Use', 'Avoid'],
  entries(poses).map(([n, p]) => [`\`${n}\``, p.emotion, face(p.face as Record<string, string>), p.use, p.avoid]),
)}

## Gestures

Short movements on top of a pose, in a key with a \`dur\`: \`{"at": 3, "gesture": "nod", "dur": 1}\`. Keep them rare (C04), and no wave, bounce or tremble on the host (C05).

${table(
  ['Gesture', 'What', 'Use', 'Longest'],
  entries(gestures).map(([n, g]) => [`\`${n}\``, g.what, g.use, g.max]),
)}

## Faces

Change one part in a key: \`{"at": 1.5, "brows": "raised"}\`. The mouth moves by itself while a character talks.

${(['mouth', 'eyes', 'brows'] as const).map((part) => `**${part}:** ${Object.entries(faces[part] as Record<string, string>).map(([k, v]) => `\`${k}\` ${v}`).join(' · ')}`).join('\n\n')}

## Looks (${entries(looks).length})

\`"look": "banker"\`. Keep one real person in one look for the whole video. The host is \`mascot\`.

${table(
  ['Look', 'Role', 'Wears', 'Use', 'Avoid'],
  entries(looks).map(([n, l]) => [`\`${n}\``, l.role, lookDesc(l), l.use, l.avoid]),
)}

## Props (held)

\`"hold": {"front": "coin"}\` on a character or in a key (\`null\` puts it away).

${table(
  ['Prop', 'What', 'Use', 'Avoid'],
  entries(props).map(([n, p]) => [`\`${n}\``, p.what, p.use, p.avoid]),
)}

## Objects (stage scenes)

\`"objects": [{"kind": "bank", "x": 1500, "scale": 1, "at": 0.5}]\`. x and y are the bottom centre. Anything not here: ask the owner for a picture to cut out, or for a new object.

${table(
  ['Object', 'What', 'Use', 'Size at scale 1'],
  entries(objects).map(([n, o]) => [`\`${n}\``, o.what, o.use, o.size]),
)}

## Other values

${table(
  ['Field', 'Values'],
  [
    ['layout', ENUMS.layout.join(', ')],
    ['layer', ENUMS.layer.join(', ')],
    ['image \`move\`', `${ENUMS.move.join(', ')}, or {"from": [x, y, zoom], "to": [x, y, zoom]}`],
    ['document mark \`type\`', ENUMS.mark.join(', ')],
    ['chart', ENUMS.chart.join(', ')],
    ['layer \`enter\` (how a layer replaces the one before)', `${ENUMS.layerEnter.join(', ')} (default slide: the new layer pushes the old one out sideways in under half a second)`],
    ['cutout \`enter\`', ENUMS.enter.join(', ')],
    ['cutout \`exit\`', ENUMS.exit.join(', ')],
    ['\`grade\` (pictures and clips)', ENUMS.grade.join(', ')],
    ['stage background \`preset\`', ENUMS.preset.join(', ')],
  ],
)}

## Colours

Use \`"accent"\` or \`"accent2"\` (the theme's colours) wherever you can, so a change of theme recolours the scene. Otherwise a palette name or a hex code like \`"#c0392b"\`.

${Object.entries(PAINT)
  .map(([n, c]) => `\`${n}\` ${c}`)
  .join(' · ')}

## Maps

Places are the project's \`places\`, then ${read('maps/world.json').countries.length} countries by name or ISO code, then ${read('maps/places.json').places.length} cities and towns (Natural Earth, public domain). Write \`"Alexandria, EG"\` when a name is ambiguous, or give \`[lon, lat]\`. Old names (Constantinople, Batavia, New Amsterdam) go in the project's \`places\`.
`;

writeFileSync(join(LIB, 'CATALOG.md'), md);
console.log(`Wrote library/CATALOG.md: ${templates.length} templates, ${themes.length} themes, ${entries(poses).length} poses, ${entries(looks).length} looks.`);
