'use strict';
// Ma2 jämföra exponential- och potensfunktioner (2.1614–2.1645), påfyllnad 2026-12-09.
// Olikheter med två gränser, talsvar med avrundning, punkter och par av värden.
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
  'fysikVardesiffrorRatt', 'formelTokens', 'formelLatex', 'splitEquation', 'normalizeAnswer', 'forenklatPolynom', 'sammaForenkladePolynom', 'kvadratkompletteratSvarRatt', 'talLika', 'intervallAv', 'sammaIntervall', 'textNyckel', 'olikhetsDelar']) if (!c[n]) ta(n);
for (const k of ['FORMEL_FN', 'MATTEFUNKTIONER', 'SPEGLA']) { const a = html.indexOf(`const ${k}=`); vm.runInContext(html.slice(a, html.indexOf(';', a) + 1), c); }
vm.runInContext('var delSvarDjup=0', c);
const b = { window: {} };
vm.runInNewContext(fs.readFileSync('uppgifterma2.js', 'utf8'), b);
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 jamfora exp pot 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};


test('olikheter med två gränser', () => {
  for (const v of ['1,24<x<16', '1.24 < x < 16', '1,238<x<16']) assert.equal(grade(Q('2.1637'), v), true, v);
  for (const v of ['x<16', '1,24<x<17', '1,3<x<16', 'x>16']) assert.equal(grade(Q('2.1637'), v), false, v);
  for (const v of ['0,36<x<9,95', '0,358<x<9,952']) assert.equal(grade(Q('2.1642'), v), true, v);
  for (const v of ['0<x<9,95', '0,36<x<10', 'x>0,36']) assert.equal(grade(Q('2.1642'), v), false, v);
});

test('kgInstruktion med olikhet visas hel', () => {
  for (const id of ['2.1637', '2.1642']) assert.match(Q(id).kgInstruktion, /2&lt;x&lt;5/, id);
  assert.match(b.window.BANKMA2.find((q) => q.id === '2.1546').kgInstruktion, /-2&lt;k&lt;2/);
});

test('talsvar och par av värden', () => {
  const ratt = [['2.1618', '10,24'], ['2.1622', '3'], ['2.1623', '-17'], ['2.1625', '2,5'], ['2.1626', '-2'], ['2.1627', '16'],
    ['2.1628', '27'], ['2.1629', '17'], ['2.1635', '8'], ['2.1636', '18'], ['2.1639', '5,0625'], ['2.1639', '5,06'],
    ['2.1641', '19'], ['2.1644', '59'], ['2.1645', '25']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1618', '1,024'], ['2.1622', '2'], ['2.1623', '17'], ['2.1626', '2'], ['2.1629', '16'], ['2.1636', '17'],
    ['2.1639', '1,5'], ['2.1641', '18'], ['2.1644', '58'], ['2.1645', '26']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  for (const [id, a, b2] of [['2.1617', '36', '32'], ['2.1630', '3', '27'], ['2.1633', '2', '3'], ['2.1638', '3', '2'], ['2.1643', '64', '256']]) {
    assert.equal(grade(Q(id), a, 0), true, id); assert.equal(grade(Q(id), b2, 1), true, id);
    assert.equal(grade(Q(id), b2, 0), false, id + ' omvänd ordning');
  }
});

test('flerval', () => {
  for (const id of ['2.1614', '2.1615', '2.1616', '2.1619', '2.1620', '2.1621', '2.1624', '2.1631', '2.1632', '2.1634', '2.1640']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
  }
});

test('32 nya kort', () => assert.equal(nya.length, 32));
