'use strict';
// Ma3c rationella ekvationer (1.1464–1.1495), påfyllnad 2026-12-08.
// Talsvar, bråksvar, svar med enhet och mängdsvar.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 rationella_ekvationer 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('rätta talsvar godtas', () => {
  const ratt = [['1.1464', '2'], ['1.1465', '5'], ['1.1466', '0'], ['1.1467', '4'], ['1.1468', '5'], ['1.1469', '3'], ['1.1471', '80'],
    ['1.1471', '80 km/h'], ['1.1472', '24'], ['1.1473', '1/6'], ['1.1474', '70'], ['1.1476', '7'], ['1.1477', '6'], ['1.1483', '6'],
    ['1.1484', '12'], ['1.1484', '12 km/h'], ['1.1485', '20'], ['1.1486', '100'], ['1.1487', '4'], ['1.1488', '1'], ['1.1489', '3'],
    ['1.1490', '60'], ['1.1492', '-4'], ['1.1493', '-4'], ['1.1494', '6']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
});

test('fel talsvar underkänns', () => {
  const fel = [['1.1464', '18'], ['1.1465', '2'], ['1.1466', '3'], ['1.1467', '-4'], ['1.1468', '-5'], ['1.1469', '-3'], ['1.1471', '40'],
    ['1.1472', '12'], ['1.1473', '6'], ['1.1474', '7'], ['1.1476', '-7'], ['1.1477', '1'], ['1.1483', '-6'], ['1.1484', '8'],
    ['1.1485', '30'], ['1.1486', '40'], ['1.1487', '2'], ['1.1488', '2'], ['1.1489', '9'], ['1.1490', '40'], ['1.1492', '4'],
    ['1.1493', '1'], ['1.1494', '-4']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('mängdsvar', () => {
  for (const [id, v, i, ok] of [['1.1475', '3', 0, true], ['1.1475', '-3', 1, true], ['1.1475', '9', 0, false],
    ['1.1478', '2', 0, true], ['1.1478', '3', 1, true], ['1.1478', '6', 1, false],
    ['1.1481', '2', 0, true], ['1.1481', '-2', 1, true], ['1.1481', '4', 0, false],
    ['1.1482', '1', 0, true], ['1.1482', '-3', 1, true], ['1.1482', '3', 1, false],
    ['1.1491', '2', 0, true], ['1.1491', '0,5', 1, true], ['1.1491', '1/2', 1, true], ['1.1491', '5', 1, false],
    ['1.1495', '-1', 0, true], ['1.1495', '0', 1, true], ['1.1495', '2', 1, false]])
    assert.equal(grade(Q(id), v, i), ok, `${id} ${v} ${i}`);
});

test('32 nya kort', () => assert.equal(nya.length, 32));
