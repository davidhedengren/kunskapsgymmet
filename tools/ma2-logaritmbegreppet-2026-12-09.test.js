'use strict';
// Ma2 logaritmbegreppet (2.1678–2.1709), påfyllnad 2026-12-09.
// Talsvar med räknare och avrundning, enheten dB, intervallgränser och lösningsmängder.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 logaritmbegreppet 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};


test('exakta talsvar', () => {
  const ratt = [['2.1678', '8'], ['2.1679', '-5'], ['2.1680', '0'], ['2.1681', '100000'], ['2.1681', '100 000'], ['2.1681', '10^5'],
    ['2.1682', '0,1'], ['2.1682', '1/10'], ['2.1683', '9'], ['2.1684', '-2,5'], ['2.1687', '0,4'], ['2.1688', '11'], ['2.1689', '1'],
    ['2.1694', '-2'], ['2.1695', '1,5'], ['2.1696', '10000'], ['2.1698', '500'], ['2.1699', '-6'], ['2.1702', '12'],
    ['2.1705', '20'], ['2.1707', '32'], ['2.1709', '70'], ['2.1701', '13']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1678', '7'], ['2.1679', '5'], ['2.1680', '1'], ['2.1681', '50'], ['2.1682', '-10'], ['2.1683', '10'],
    ['2.1684', '2,5'], ['2.1688', '-11'], ['2.1694', '2'], ['2.1695', '3'], ['2.1698', '1000'], ['2.1702', '-12'],
    ['2.1705', '-5'], ['2.1707', '31'], ['2.1709', '69'], ['2.1701', '12']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('svar med räknare godtas avrundade', () => {
  const ratt = [['2.1691', '3,301'], ['2.1691', '3,30'], ['2.1692', '1,602'], ['2.1692', '1,60'], ['2.1693', '15,85'], ['2.1693', '15,8'],
    ['2.1700', '74,8 dB'], ['2.1700', '74,77'], ['2.1704', '31,6'], ['2.1704', '31,62'], ['2.1706', '1,857'], ['2.1706', '1,86']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1691', '3,1'], ['2.1692', '4'], ['2.1693', '12'], ['2.1700', '210 dB'], ['2.1704', '1,5'], ['2.1706', '1,8']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('par och lösningsmängd', () => {
  assert.equal(grade(Q('2.1690'), '2', 0), true); assert.equal(grade(Q('2.1690'), '3', 1), true);
  assert.equal(grade(Q('2.1690'), '3', 0), false);
  assert.equal(grade(Q('2.1708'), '0', 0), true); assert.equal(grade(Q('2.1708'), '1', 1), true);
});

test('flerval', () => {
  for (const id of ['2.1685', '2.1686', '2.1697', '2.1703']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
  }
});

test('32 nya kort', () => assert.equal(nya.length, 32));
