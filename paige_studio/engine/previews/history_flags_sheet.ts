// Stills script: one contact sheet of every flag (name + ok/VERIFY). No video. Run: npx tsx engine/previews/history_flags_sheet.ts
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import puppeteer from 'puppeteer-core';
import {mkdirSync, writeFileSync} from 'node:fs';
import {FLAGS, Flag, type FlagName} from '../src/history/flags';

const names = Object.keys(FLAGS) as FlagName[];
const cols = 8, tileW = 160, tileH = 150, W = cols * tileW, H = Math.ceil(names.length / cols) * tileH;
const tiles = names.map((code, i) => {
  const f = FLAGS[code], s = Math.min(140 / f.width, 90 / 100);
  const x = (i % cols) * tileW, y = Math.floor(i / cols) * tileH;
  const flag = renderToStaticMarkup(createElement(Flag, {name: code, mount: 'badge'}));
  const ok = f.status === 'ok';
  return `<g transform="translate(${x} ${y})"><g transform="translate(${(tileW - f.width * s) / 2} 10) scale(${s})">${flag}<rect width="${f.width}" height="100" fill="none" stroke="#28201c" stroke-width="1"/></g>
    <text x="80" y="118" text-anchor="middle" font-family="Arial" font-size="12" fill="#28201c">${code} ${f.name}</text>
    <text x="80" y="138" text-anchor="middle" font-family="Arial" font-weight="700" font-size="14" fill="${ok ? '#1f7a3a' : '#b3261e'}">${ok ? 'ok' : 'VERIFY'}</text></g>`;
}).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#f1ede4"/>${tiles}</svg>`;
mkdirSync('out/history_format/flags', {recursive: true});
writeFileSync('out/history_format/flags/sheet.svg', svg);
const browser = await puppeteer.launch({executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true});
try {
  const page = await browser.newPage();
  await page.setViewport({width: W, height: H});
  await page.setContent(`<body style="margin:0">${svg}</body>`);
  writeFileSync('out/history_format/flags/sheet.jpg', await page.screenshot({type: 'jpeg', quality: 88}));
} finally { await browser.close(); }
console.log(`${names.length} flags -> out/history_format/flags/sheet.jpg (${W}x${H})`);
