'use strict';
// Ma3c kontinuitet (1.1432–1.1463), påfyllnad 2026-12-08.
// Talsvar, bråksvar, ordnade svar och mängdsvar.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 kontinuitet 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('rätta talsvar godtas', () => {
  const ratt = [['1.1432', '4'], ['1.1433', '2'], ['1.1435', '5'], ['1.1437', '4'], ['1.1438', '3'], ['1.1439', '1'], ['1.1440', '9'],
    ['1.1441', '7'], ['1.1444', '250'], ['1.1445', '-8'], ['1.1446', '3'], ['1.1450', '3'], ['1.1451', '-4'], ['1.1452', '-16'],
    ['1.1453', '-2'], ['1.1454', '4'], ['1.1456', '1,25'], ['1.1456', '5/4'], ['1.1459', '3'], ['1.1462', '-0,5'], ['1.1462', '-1/2']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
});

test('fel talsvar underkänns', () => {
  const fel = [['1.1432', '2'], ['1.1433', '5'], ['1.1435', '2'], ['1.1437', '0'], ['1.1438', '2'], ['1.1439', '3'], ['1.1440', '3'],
    ['1.1441', '4'], ['1.1444', '1000'], ['1.1445', '0'], ['1.1446', '-3'], ['1.1450', '12'], ['1.1451', '4'], ['1.1452', '16'],
    ['1.1453', '2'], ['1.1454', '2'], ['1.1456', '2'], ['1.1459', '1'], ['1.1462', '0,5']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade svar och mängdsvar', () => {
  for (const [id, v, i, ok] of [['1.1447', '2', 0, true], ['1.1447', '4', 1, true], ['1.1447', '4', 0, false],
    ['1.1448', '2', 0, true], ['1.1448', '5', 1, true], ['1.1448', '8', 0, false],
    ['1.1455', '5', 0, true], ['1.1455', '3', 1, true], ['1.1455', '3', 0, false],
    ['1.1457', '9', 0, true], ['1.1457', '6', 1, true], ['1.1457', '3', 0, false],
    ['1.1458', '4', 0, true], ['1.1458', '-1', 1, true], ['1.1458', '1', 1, false],
    ['1.1460', '5', 0, true], ['1.1460', '-1', 1, true], ['1.1460', '1', 1, false],
    ['1.1463', '0', 0, true], ['1.1463', '1', 1, true], ['1.1463', '2', 1, false]])
    assert.equal(grade(Q(id), v, i), ok, `${id} ${v} ${i}`);
});
