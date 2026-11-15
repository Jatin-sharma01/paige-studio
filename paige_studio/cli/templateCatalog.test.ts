import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {join} from 'node:path';
import {ROOT} from './project';
import {templateCatalog} from './templateCatalog';
const rows=templateCatalog();
assert.equal(rows.length,readdirSync(join(ROOT,'library/templates')).filter(f=>f.endsWith('.json')).length,'Catalog omitted an existing template');
assert.equal(new Set(rows.map(r=>r.name)).size,rows.length,'Duplicate template identity');
for(const row of rows){assert.ok(row.name && ['full','host','stage','kinetic'].includes(row.layout));assert.equal(typeof row.description,'string');assert.ok(row.fill && typeof row.fill==='object');}
for(const name of ['full-flow','full-jenga','full-receipt','full-life-timeline'])assert.ok(rows.some(r=>r.name===name && r.use && r.avoid),'Core animated family lacks planning guidance');
console.log(`${rows.length} templates discoverable with source purpose, limits and authoring inputs.`);
