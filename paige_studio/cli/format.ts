// Writes JSON the way people read it: two-space indents, and anything short
// enough kept on one line. Used for scenes.json and the review files.
const flat = (v: unknown): string => {
  if (Array.isArray(v)) return `[${v.map(flat).join(', ')}]`;
  if (v && typeof v === 'object') {
    const e = Object.entries(v as Record<string, unknown>).filter(([, x]) => x !== undefined);
    return `{${e.map(([k, x]) => `${JSON.stringify(k)}: ${flat(x)}`).join(', ')}}`;
  }
  return JSON.stringify(v) ?? 'null';
};

export const formatJson = (value: unknown, width = 110): string => {
  const go = (v: unknown, indent: string, lead: number): string => {
    const f = flat(v);
    if (v === null || typeof v !== 'object' || indent.length + lead + f.length <= width) return f;
    const inner = indent + '  ';
    if (Array.isArray(v)) return `[\n${v.map((x) => inner + go(x, inner, 0)).join(',\n')}\n${indent}]`;
    const e = Object.entries(v as Record<string, unknown>).filter(([, x]) => x !== undefined);
    return `{\n${e.map(([k, x]) => `${inner}${JSON.stringify(k)}: ${go(x, inner, k.length + 4)}`).join(',\n')}\n${indent}}`;
  };
  return go(value, '', 0) + '\n';
};

if (process.argv[1]?.endsWith('format.ts')) {
  // npx tsx cli/format.ts file.json [...]: reformat files in place
  const {readFileSync, writeFileSync} = await import('node:fs');
  for (const f of process.argv.slice(2)) writeFileSync(f, formatJson(JSON.parse(readFileSync(f, 'utf8'))));
}
