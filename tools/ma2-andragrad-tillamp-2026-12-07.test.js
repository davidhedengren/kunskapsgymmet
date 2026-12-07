'use strict';
/* Ma2 andragradsfunktioner_tillampningar, påfyllnad 2026-12-07 (Uppgiftslabbet agent/MA2_ANDRAGRAD_TILLAMP_2026-12-07.md):
   rätta svar godtas med och utan enhet, fel nekas, intervallsvar är ordnade. */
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
const b = { window: {} };
vm.runInNewContext(fs.readFileSync('uppgifterma2.js', 'utf8'), b);
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 andragrad tillämpningar 2026-12-07');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('29 kort 2.1262–2.1290', () => {
  assert.equal(nya.length, 29);
  assert.equal(nya[0].id, '2.1262');
  assert.equal(nya.at(-1).id, '2.1290');
});

test('rätta svar godtas, fel nekas', () => {
  const ratt = [['2.1262', '3,75'], ['2.1262', '3,75 m'], ['2.1263', '2 m'], ['2.1265', '2'], ['2.1266', '9 m'], ['2.1267', '1 dm'],
    ['2.1268', '2 s'], ['2.1269', '8'], ['2.1270', '45 m'], ['2.1271', '2'], ['2.1272', '2 s'], ['2.1273', '20'], ['2.1274', '7,6'],
    ['2.1274', '7,62 m'], ['2.1275', '36 cm²'], ['2.1275', '36'], ['2.1276', '50 kr'], ['2.1277', '8 m²'], ['2.1278', '40'],
    ['2.1278', '40 tröjor'], ['2.1279', '32'], ['2.1280', '49'], ['2.1281', '35 kr'], ['2.1283', '100'], ['2.1283', '100 bullar'],
    ['2.1286', '2 s'], ['2.1290', '44,7'], ['2.1290', '45 m']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1262', '3,7'], ['2.1263', '3'], ['2.1265', '20'], ['2.1266', '3'], ['2.1267', '2'], ['2.1269', '4'], ['2.1270', '3'],
    ['2.1271', '-1'], ['2.1274', '1,4'], ['2.1275', '6'], ['2.1276', '5000'], ['2.1278', '600'], ['2.1279', '4'], ['2.1281', '5'],
    ['2.1283', '50'], ['2.1286', '4'], ['2.1290', '52,4']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade svar: intervallgränser och ränna', () => {
  for (const [id, a, b2] of [['2.1284', '2', '6'], ['2.1287', '4', '12'], ['2.1288', '10', '40'], ['2.1289', '3', '7'], ['2.1282', '10', '200']]) {
    assert.equal(grade(Q(id), a, 0), true, id);
    assert.equal(grade(Q(id), b2, 1), true, id);
    assert.equal(grade(Q(id), b2, 0), false, id);
  }
});
