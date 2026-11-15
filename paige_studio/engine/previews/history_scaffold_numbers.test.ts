import assert from 'node:assert/strict';
import {test} from 'node:test';
import {parseQuantities, tidy, years} from '../src/history/scaffold/numbers';

const one = (s: string) => { const q = parseQuantities(s); assert.equal(q.length, 1, s + ' -> ' + JSON.stringify(q)); return q[0]; };
test('decimals with a magnitude word, split by the aligner, read whole', () => {
  const q = one('$1 .2 trillion in market wealth vanished');
  assert.equal(q.kind, 'money'); assert.equal(q.value, 1.2e12); assert.equal(q.raw, '$1.2 trillion');
  assert.equal(one('up to 1 .2 trillion dollars, to fill').value, 1.2e12);
  assert.equal(one('to lend $17 .4 billion to GM').value, 17.4e9);
  assert.equal(one('saved between 1 .6 million').value, 1.6e6);
});
test('thousands separators and plain amounts', () => {
  assert.equal(one('worth $12,500 each').value, 12500);
  assert.equal(one('nearly 800 ,000 jobs a month'.replace(' ,', ',')).value, 800000);
  assert.equal(one('a $700 billion bailout').value, 7e11);
  assert.equal(one('the revised 700 billion dollar bailout').kind, 'money');
});
test('percent in every spelling', () => {
  for (const [s, v] of [['rose 9.5%', 9.5], ['ninety-four percent white', 94], ['thirty-eight percent of the vote', 38], ['an eighty percent approval', 80], ['12 per cent', 12]] as const) {
    const q = one(s); assert.equal(q.kind, 'percent', s); assert.equal(q.value, v, s);
  }
});
test('million, billion and trillion, spoken and digit', () => {
  assert.equal(one('thirty-two million dollars in January').value, 32e6);
  assert.equal(one('2 million people').value, 2e6);
  assert.equal(one('two hundred and forty thousand people packed the lawn').value, 240000);
  assert.equal(one('seventy million Americans tuned in').value, 70e6);
  assert.equal(one('a million workers').value, 1e6);
  assert.equal(one('trillions in swaps'.replace('trillions', 'two trillion')).value, 2e12);
});
test('ranges, including a unit written once and spoken-plus-digit ends', () => {
  const a = one('twelve or 13% of the vote');
  assert.equal(a.kind, 'range'); assert.equal(a.lo, 12); assert.equal(a.hi, 13); assert.equal(a.unit, 'percent');
  const b = one('passed 263 to 171'); assert.equal(b.kind, 'range'); assert.equal(b.lo, 263); assert.equal(b.hi, 171);
  const c = one('between 1.6 million and 3.3 million jobs'); assert.equal(c.kind, 'range'); assert.equal(c.lo, 1.6e6); assert.equal(c.hi, 3.3e6);
  const d = one('between 12 and 15 percent'); assert.equal(d.unit, 'percent');
});
test('a year is not a quantity, and neither is a date or a law number', () => {
  assert.deepEqual(parseQuantities('On November 4, 2008 in 2016 and since 1999'), []);
  assert.deepEqual(parseQuantities('On January 3, 2008 it began'), []);
  assert.deepEqual(parseQuantities('Public Law 111.5 was signed'), []);
  assert.deepEqual(years('In 2008 and by 1999, $2008 aside'), [2008, 1999]);
  assert.equal(one('$2,000 in 2008').value, 2000);
  assert.equal(one('2008 dollars in savings'.replace('2008 dollars', '2008 dollars')).kind, 'money');
});
test('words that are not figures stay words', () => {
  assert.deepEqual(parseQuantities('One of the largest, two men and a dog'), []);
  assert.equal(tidy('158 -year -old firm'), '158-year-old firm');
});
