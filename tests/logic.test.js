import test from 'node:test';
import assert from 'node:assert/strict';
import { analyse, addMonths, objectionLetter } from '../src/logic.js';

test('late statement puts back-payment in question, no double count', () => {
  const r = analyse({periodEnd:'2025-12-31',received:'2027-01-20',demanded:640,share:3040,advances:2400,items:[{label:'Hausverwaltung',category:'admin',amount:186}]});
  assert.equal(r.late, true);
  assert.equal(r.disputable, 640);
});
test('on-time statement sums item-level findings', () => {
  const r = analyse({periodEnd:'2025-12-31',received:'2026-11-01',demanded:640,share:3040,advances:2400,heating:1000,consumptionPct:70,consumptionBased:true,items:[{label:'Reparatur',category:'repair',amount:142}]});
  assert.equal(r.late, false);
  assert.equal(r.disputable, 142);
});
test('heating outside 50-70 percent consumption gives 15 percent cut', () => {
  const r = analyse({heating:1000,consumptionPct:30,consumptionBased:true,items:[]});
  assert.equal(r.heatingCut, 150);
});
test('area and arithmetic gaps are found', () => {
  const r = analyse({demanded:800,share:3040,advances:2400,realArea:68,billedArea:74,items:[]});
  assert.ok(r.areaOvercharge > 240 && r.areaOvercharge < 250);
  assert.equal(r.arithmeticGap, 160);
});
test('addMonths handles year end', () => {
  assert.equal(addMonths('2025-12-31',12).getFullYear(), 2026);
  assert.equal(addMonths('2025-12-31',12).getMonth(), 11);
});
test('letter cites basis and amount', () => {
  const input={periodEnd:'2025-12-31',received:'2027-01-20',demanded:640,items:[]};
  const letter=objectionLetter(input,analyse(input),'de');
  assert.match(letter,/Einwendungen/);
  assert.match(letter,/556/);
});
test('empty input is clean', () => {
  const r=analyse({items:[]});
  assert.equal(r.disputable,0);
  assert.equal(r.findings.length,0);
});

import { readFileSync } from 'node:fs';
test('theme contrast overrides and aria-pressed present', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.ok(css.includes('.ghost.danger'), 'theme contrast overrides in external CSS');
  assert.ok(!/<style[\s>]/.test(html), 'no inline style block');
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), 'no inline script');
  assert.ok(html.includes('aria-pressed'));
});
