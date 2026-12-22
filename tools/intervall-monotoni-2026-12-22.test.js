'use strict';
// Var en funktion växer eller avtar: läroböckerna tar med ändpunkterna (x ≤ −2), andra gör det inte (x < −2). Båda ska godtas.
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'), c = vm.createContext({ state: {} });
const ta = (n) => { const a = html.indexOf(`function ${n}(`); assert.ok(a >= 0, n); vm.runInContext(html.slice(a, html.indexOf('\n}', a) + 2), c); };
for (const n of ['normalizeDecimalComma', 'explicitMultiplikation', 'isPureNumberExpression', 'numericValue', 'tillNerdamer', 'normalizeMathInput',
  'latexToPlain', 'stadaSvar', 'hogerled', 'talAv', 'talLika', 'naraNog', 'olikhetsDelar', 'intervallAv', 'sammaIntervall', 'textNyckel', 'formatRatt']) ta(n);
for (const k of ['MATTEFUNKTIONER', 'SPEGLA']) { const a = html.indexOf(`const ${k}=`); vm.runInContext(html.slice(a, html.indexOf(';', a) + 1), c); }
const ratt = (s, f, format = 'intervall_monotoni') => c.formatRatt(s, f, { format, tolerans: 0 });

test('ändpunkterna får vara med eller inte', () => {
  for (const s of ['x<-2 eller x>1', 'x<=-2 eller x>=1', 'x≤-2 eller x≥1', 'x>=1 eller x<=-2', 'x≤-2 och x≥1', 'x<-2 eller x≥1'])
    assert.equal(ratt(s, 'x<-2 eller x>1'), true, s);
  for (const s of ['-2<x<1', '-2<=x<=1', '-2≤x≤1', '-2≤x<1', '[-2, 1]', '(-2, 1)'])
    assert.equal(ratt(s, '-2<x<1'), true, s);
});

test('fel gränser och fel riktning underkänns', () => {
  for (const s of ['x>-2 eller x<1', 'x<=-2', 'x≤-1 eller x≥1', '-2≤x≤1', '']) assert.equal(ratt(s, 'x<-2 eller x>1'), false, s);
  for (const s of ['x<=-2 eller x>=1', '-2≤x≤2', 'x≤1']) assert.equal(ratt(s, '-2<x<1'), false, s);
});

test('formatet intervall skiljer fortfarande på < och ≤', () => {
  assert.equal(ratt('-2<=x<=1', '-2<x<1', 'intervall'), false);
  assert.equal(ratt('-2<x<1', '-2<x<1', 'intervall'), true);
});
