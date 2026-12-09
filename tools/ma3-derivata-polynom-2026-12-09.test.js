'use strict';
// Ma3c derivata_polynom (2.1570–2.1601), påfyllnad 2026-12-09.
// Talsvar, bråksvar och svar med flera tal (x-värden i mängd, parametrar i ordning).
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 derivata_polynom 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('rätta talsvar godtas', () => {
  const ratt = [['2.1570', '3'], ['2.1570', 'x=3'], ['2.1571', '-2'], ['2.1571', '−2'], ['2.1573', '-6'], ['2.1574', '-4'], ['2.1575', '-1'],
    ['2.1578', '2'], ['2.1579', '5'], ['2.1580', '-3'], ['2.1587', '-3'], ['2.1590', '1'], ['2.1595', '2'], ['2.1596', '1/4'],
    ['2.1596', '0,25'], ['2.1599', '2'], ['2.1600', '9'], ['2.1601', '12']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
});

test('fel talsvar underkänns', () => {
  const fel = [['2.1570', '-3'], ['2.1570', '6'], ['2.1571', '2'], ['2.1573', '6'], ['2.1574', '4'], ['2.1575', '-4'], ['2.1578', '20'],
    ['2.1579', '0'], ['2.1580', '3'], ['2.1587', '3'], ['2.1590', '2'], ['2.1595', '-3'], ['2.1596', '4'], ['2.1596', '0,2'],
    ['2.1599', '-2'], ['2.1600', '3'], ['2.1601', '4']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('svar med flera tal', () => {
  for (const [id, v] of [['2.1576', [-2, 2]], ['2.1582', [-2, 4]], ['2.1583', [-3, 2]], ['2.1584', [-3, 0, 3]], ['2.1588', [4, -5]],
    ['2.1589', [-3, 3]], ['2.1592', [-6, 2]], ['2.1593', [-1.5, -6]], ['2.1594', [1, 2]], ['2.1597', [-1, 3]], ['2.1598', [1, -3]]]) {
    v.forEach((x, i) => assert.equal(grade(Q(id), String(x).replace('.', ','), i), true, `${id}[${i}] ${x}`));
    assert.equal(grade(Q(id), String(v[0] + 1), 0), false, id);
  }
  assert.equal(Q('2.1584').svarsstruktur, 'mängd');
  assert.equal(Q('2.1593').svarsstruktur, 'ordnad');
});

test('flerval har ett rätt alternativ', () => {
  for (const q of nya.filter((q) => q.svarstyp === 'alternativ')) assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
});

test('32 nya kort', () => assert.equal(nya.length, 32));
