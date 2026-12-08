'use strict';
// Ma3c talet e (2.1474–2.1505), påfyllnad 2026-12-08.
// Uttryckssvar kräver nerdamer (bara i webbläsaren), så här kontrolleras format och talsvar.
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), vm = require('vm');
const html = fs.readFileSync('index.html', 'utf8'), c = vm.createContext({ state: {} });
vm.runInContext(html.slice(html.indexOf('const SI_PREFIX='), html.indexOf('\nfunction numerisktSvar(')), c);
const ta = (n) => { const a = html.indexOf(`function ${n}(`); assert.ok(a >= 0, n); vm.runInContext(html.slice(a, html.indexOf('\n}', a) + 2), c); };
for (const name of ['ENHETSBASER', 'ENHETSORD']) { const a = html.indexOf('const ' + name + '='); vm.runInContext(html.slice(a, html.indexOf('\n', a)), c); }
for (const n of ['raknTolka', 'normalizeDecimalComma', 'explicitMultiplikation', 'isPureNumberExpression', 'numericValue', 'tillNerdamer',
  'normalizeMathInput', 'latexToPlain', 'utanEnhet', 'stadaSvar', 'enhetMedOrd', 'skrivetMattal', 'arEnhetsord', 'delaEnhet', 'talAv',
  'rotListor', 'rotVarde', 'helTalvarde', 'normaliseraGrundpotens', 'rotListaRatt', 'formatRatt', 'enhetsJamforelse',
  'rentNumerisktSvar', 'hogerled', 'naraNog', 'numerisktSvar', 'friAvrundningRatt', 'metadataForDel', 'expandGameTask', 'faltVarde',
  'faltFlagga', 'svarsPlan', 'arLatexSvar', 'latexElevsvar', 'delSvarRatt', 'delSvarRattBas', 'fysikVardesiffror',
  'fysikVardesiffrorRatt', 'formelTokens', 'formelLatex']) if (!c[n]) ta(n);
for (const k of ['FORMEL_FN', 'MATTEFUNKTIONER']) { const a = html.indexOf(`const ${k}=`); vm.runInContext(html.slice(a, html.indexOf(';', a) + 1), c); }
vm.runInContext('var delSvarDjup=0', c);
const b = { window: {} };
vm.runInNewContext(fs.readFileSync('uppgiftermato1.js', 'utf8'), b);
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 talet_e 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 2.1474–2.1505', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '2.1474');
  assert.equal(nya.at(-1).id, '2.1505');
});

test('uttryckssvar har formatet uttryck och inga LaTeX-tecken', () => {
  const ut = nya.filter((q) => q.svarstyp === 'uttryck');
  assert.equal(ut.length, 12);
  for (const q of ut) {
    assert.equal(q.svarFormat, 'uttryck', q.id);
    assert.ok(typeof q.rättSvar === 'string' && !q.rättSvar.includes(String.fromCharCode(92)), q.id);
  }
});

test('talsvar: rätt godtas med och utan enhet, fel nekas', () => {
  const ratt = [['2.1478', '-2'], ['2.1479', '1,1'], ['2.1483', '5'], ['2.1484', '3'], ['2.1485', '90'], ['2.1485', '90 °C'],
    ['2.1486', '5'], ['2.1489', '269'], ['2.1489', '269 bakterier/h'], ['2.1492', '0,5'], ['2.1492', '1/2'], ['2.1493', '-8,78'],
    ['2.1493', '-8,78 mg/h'], ['2.1497', '1'], ['2.1498', '2500'], ['2.1500', '-1'], ['2.1501', '7,5'], ['2.1501', '7,5 liter/min'],
    ['2.1504', '1,44'], ['2.1504', '1,44 h'], ['2.1505', '2']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1478', '2'], ['2.1479', '3'], ['2.1483', '-5'], ['2.1484', '1'], ['2.1485', '70'], ['2.1486', '1,61'],
    ['2.1489', '200'], ['2.1492', '2'], ['2.1493', '8,78'], ['2.1497', '2'], ['2.1498', '1000'], ['2.1500', '1'], ['2.1501', '15'],
    ['2.1504', '6,93'], ['2.1505', '-2']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('a och b i 2.1503 rättas var för sig', () => {
  assert.equal(grade(Q('2.1503'), '4', 0), true);
  assert.equal(grade(Q('2.1503'), '-3', 1), true);
  assert.equal(grade(Q('2.1503'), '-3', 0), false);
});

test('flerval: ett rätt alternativ som inte står först, kommentarer till fel', () => {
  const alt = nya.filter((x) => x.svarstyp === 'alternativ');
  assert.equal(alt.length, 4);
  for (const q of alt) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
    assert.ok(!q.alternativ[0].ratt, q.id);
  }
});
