'use strict';
// Ma3c derivatan av exponentialfunktioner (2.1602–2.1633), påfyllnad 2026-12-09.
// Talsvar (decimaltal, uttryck med e och ln, enheter), deluppgifter och flerval.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 derivata_exponential 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('rätta talsvar godtas', () => {
  const ratt = [['2.1603', '1500'], ['2.1603', '1500 kr/år'], ['2.1604', '4,5'], ['2.1606', '-0,2'], ['2.1608', '3,5'],
    ['2.1612', '15000'], ['2.1612', '15 000 m³'], ['2.1613', '12'], ['2.1614', '0,2'], ['2.1614', '1/5'], ['2.1615', '7,5'],
    ['2.1615', '7,5 g/år'], ['2.1616', '-0,8'], ['2.1617', '8,32'], ['2.1619', '4'], ['2.1620', '0,3'], ['2.1622', '1,35'],
    ['2.1622', '10e^(-2)'], ['2.1623', '4,6'], ['2.1623', '4,62 h'], ['2.1624', '4,16'], ['2.1624', '3ln(4)'], ['2.1625', '-6'],
    ['2.1627', '1,28'], ['2.1627', 'e^(0,25)'], ['2.1628', '0,6'], ['2.1628', '0,6 °C/min'], ['2.1629', '3,64'], ['2.1630', '10,9'],
    ['2.1630', '12/ln(3)'], ['2.1631', '6,9'], ['2.1631', '6,93 h'], ['2.1632', '12,5'], ['2.1633', '22,2'], ['2.1633', '32ln(2)']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
});

test('fel talsvar underkänns', () => {
  const fel = [['2.1603', '25000'], ['2.1604', '9'], ['2.1606', '0,2'], ['2.1612', '13,5'], ['2.1613', '20'], ['2.1614', '0,8'],
    ['2.1615', '12'], ['2.1616', '0,8'], ['2.1617', '2,08'], ['2.1619', '2'], ['2.1620', '7,5'], ['2.1622', '10'], ['2.1623', '6,7'],
    ['2.1624', '12'], ['2.1625', '6'], ['2.1627', '0,25'], ['2.1628', '2,4'], ['2.1629', '6'], ['2.1630', '6'], ['2.1631', '20'],
    ['2.1632', '5'], ['2.1633', '32']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('svar med flera tal och deluppgifter', () => {
  for (const [id, v] of [['2.1602', [6, -12, 1.2]], ['2.1609', [2, -0.4, 0.25]], ['2.1610', [1, 4]], ['2.1618', [-0.3, -3.6, 20]]]) {
    v.forEach((x, i) => assert.equal(grade(Q(id), String(x).replace('.', ','), i), true, `${id}[${i}] ${x}`));
    assert.equal(grade(Q(id), String(v[0] + 1), 0), false, id);
    const q = Q(id);
    assert.equal(q.spelDelning, 'deluppgifter', id);
    assert.ok(q.spelIntro && q.t.startsWith(q.spelIntro), id);
  }
});

test('flerval har ett rätt alternativ', () => {
  for (const q of nya.filter((q) => q.svarstyp === 'alternativ')) assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
});

test('32 nya kort', () => assert.equal(nya.length, 32));
