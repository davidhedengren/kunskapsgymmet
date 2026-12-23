'use strict';
// Ma3c problemlösning med derivata (3.1433–3.1464), påfyllnad 2026-12-08.
// Talsvar med och utan enhet, negativa svar, decimaltal och koordinatsvaret 3.1450.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 problemlosning_derivata 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('rätta talsvar godtas', () => {
  const ratt = [['3.1434', '20'], ['3.1435', '2'], ['3.1436', '5'], ['3.1437', '4'], ['3.1438', '180'], ['3.1440', '19,6'],
    ['3.1441', '60'], ['3.1442', '3'], ['3.1443', '-10'], ['3.1445', '3'], ['3.1446', '0,8'], ['3.1447', '1'], ['3.1448', '26'],
    ['3.1449', '-16'], ['3.1451', '2'], ['3.1453', '8'], ['3.1454', '10'], ['3.1455', '18'], ['3.1456', '-7'], ['3.1457', '20'],
    ['3.1458', '200'], ['3.1459', '6,25'], ['3.1460', '75'], ['3.1461', '-2'], ['3.1462', '4'], ['3.1463', '28'], ['3.1464', '108']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
});

test('svar med enhet godtas', () => {
  for (const [id, v] of [['3.1434', '20 m/s'], ['3.1440', '19,6 m/s'], ['3.1458', '200 m²'], ['3.1460', '75 kr'], ['3.1463', '28 m']])
    assert.equal(grade(Q(id), v), true, id + ' ' + v);
});

test('fel talsvar underkänns', () => {
  const fel = [['3.1434', '16'], ['3.1435', '4'], ['3.1436', '10'], ['3.1437', '1'], ['3.1438', '35'], ['3.1440', '9,8'],
    ['3.1441', '12'], ['3.1442', '5'], ['3.1443', '10'], ['3.1445', '-1'], ['3.1446', '1,2'], ['3.1447', '2'], ['3.1448', '28'],
    ['3.1449', '16'], ['3.1451', '4'], ['3.1453', '14'], ['3.1454', '60'], ['3.1455', '10'], ['3.1456', '11'], ['3.1457', '-30'],
    ['3.1458', '400'], ['3.1459', '12,5'], ['3.1460', '150'], ['3.1461', '1'], ['3.1462', '2'], ['3.1463', '20'], ['3.1464', '54']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('koordinatsvaret 3.1450', () => {
  assert.equal(grade(Q('3.1450'), '2', 0), true);
  assert.equal(grade(Q('3.1450'), '-16', 1), true);
  assert.equal(grade(Q('3.1450'), '-2', 0), false);
  assert.equal(grade(Q('3.1450'), '16', 1), false);
});
