'use strict';
// Ma3c ändringskvoter (2.1442–2.1473), påfyllnad 2026-12-08.
// Talsvar rättas med och utan enhet, felräkningar nekas, och flervalen kontrolleras.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 andringskvoter 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 2.1442–2.1473', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '2.1442');
  assert.equal(nya.at(-1).id, '2.1473');
});

test('talsvar: rätt godtas med och utan enhet, fel nekas', () => {
  const ratt = [['2.1442', '-3'], ['2.1443', '2'], ['2.1444', '0,2'], ['2.1444', '0,2 kg/vecka'], ['2.1445', '-4'], ['2.1445', '-4 cm/h'],
    ['2.1446', '-2'], ['2.1448', '10'], ['2.1449', '15'], ['2.1450', '30'], ['2.1451', '-2'], ['2.1452', '-2'], ['2.1452', '-2 °C/min'],
    ['2.1454', '1'], ['2.1455', '-1'], ['2.1456', '0,2'], ['2.1456', '1/5'], ['2.1457', '14,7'], ['2.1457', '14,7 m/s'], ['2.1458', '50'],
    ['2.1459', '30'], ['2.1459', '30 km/h'], ['2.1460', '-2'], ['2.1462', '-20000'], ['2.1462', '-20 000'], ['2.1464', '2,2'],
    ['2.1465', '4'], ['2.1466', '72'], ['2.1466', '72 km/h'], ['2.1467', '5'], ['2.1468', '17,5'], ['2.1469', '3'], ['2.1471', '5'],
    ['2.1471', '5 m/s'], ['2.1472', '3'], ['2.1473', '6']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1442', '3'], ['2.1443', '6'], ['2.1444', '2,4'], ['2.1445', '4'], ['2.1446', '2'], ['2.1448', '30'], ['2.1449', '45'],
    ['2.1450', '90'], ['2.1451', '2'], ['2.1452', '2'], ['2.1454', '3'], ['2.1455', '1'], ['2.1456', '1'], ['2.1457', '9,8'],
    ['2.1458', '250'], ['2.1459', '0,5'], ['2.1460', '16'], ['2.1462', '20000'], ['2.1464', '4,4'], ['2.1466', '75'], ['2.1467', '7'],
    ['2.1468', '22,5'], ['2.1469', '-3'], ['2.1471', '4,8'], ['2.1472', '2'], ['2.1473', '5']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('flera delar rättas var för sig', () => {
  assert.equal(grade(Q('2.1463'), '-10', 0), true);
  assert.equal(grade(Q('2.1463'), '-20', 1), true);
  assert.equal(grade(Q('2.1463'), '-20', 0), false);
  assert.equal(grade(Q('2.1470'), '3', 0), true);
  assert.equal(grade(Q('2.1470'), '6', 1), true);
  assert.equal(grade(Q('2.1470'), '6', 0), false);
});

test('flerval: ett rätt alternativ som inte står först, kommentarer till fel', () => {
  const alt = nya.filter((x) => x.svarstyp === 'alternativ');
  assert.equal(alt.length, 3);
  for (const q of alt) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
    assert.ok(!q.alternativ[0].ratt, q.id);
  }
});
