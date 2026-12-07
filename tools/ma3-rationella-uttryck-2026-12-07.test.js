'use strict';
/* Ma3c rationella uttryck, påfyllnad 2026-12-07 (Uppgiftslabbet agent/MA3_RATIONELLA_UTTRYCK_2026-12-07.md):
   rätta svar godtas med och utan enhet, mängder i valfri ordning, ordnade svar och flerval; fel nekas. */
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 rationella_uttryck 2026-12-07');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 1.1272–1.1303', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '1.1272');
  assert.equal(nya.at(-1).id, '1.1303');
});

test('talsvar: rätt godtas, fel nekas', () => {
  const ratt = [['1.1272', '3'], ['1.1273', '-4'], ['1.1273', 'x=-4'], ['1.1275', '2'], ['1.1276', '3'], ['1.1277', '0,75'], ['1.1277', '3/4'],
    ['1.1279', '4'], ['1.1280', '1'], ['1.1282', '10'], ['1.1282', '10 h'], ['1.1283', '-2,5'], ['1.1285', '4'], ['1.1287', '35'], ['1.1287', '35 kr'],
    ['1.1288', '16'], ['1.1290', '5'], ['1.1290', '5 mg/l'], ['1.1291', '3'], ['1.1293', '2'], ['1.1294', '1,5'], ['1.1294', '3/2'], ['1.1295', '6'],
    ['1.1296', '40'], ['1.1296', '40 liter'], ['1.1297', '3'], ['1.1299', '15'], ['1.1299', '15 cm'], ['1.1301', '12'], ['1.1303', '10'], ['1.1303', '10 km/h']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1272', '-3'], ['1.1273', '4'], ['1.1275', '-5'], ['1.1276', '-3'], ['1.1277', '1,33'], ['1.1279', '-4'], ['1.1280', '-1'],
    ['1.1282', '90'], ['1.1283', '2,5'], ['1.1285', '2'], ['1.1287', '20'], ['1.1288', '4'], ['1.1290', '10'], ['1.1291', '2'], ['1.1293', '9'],
    ['1.1294', '2,5'], ['1.1295', '-6'], ['1.1296', '80'], ['1.1297', '-3'], ['1.1299', '7,5'], ['1.1301', '2'], ['1.1303', '-3']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('mängder, ordnade svar och flerval', () => {
  for (const [id, a, b] of [['1.1278', '0', '7'], ['1.1284', '-3', '0'], ['1.1289', '-4', '2'], ['1.1298', '0', '1']]) {
    assert.equal(grade(Q(id), a, 0), true, id);
    assert.equal(grade(Q(id), b, 1), true, id);
    assert.equal(grade(Q(id), '5', 0), false, id);
  }
  assert.equal(grade(Q('1.1300'), '3', 0), true);
  assert.equal(grade(Q('1.1300'), '2', 1), true);
  assert.equal(grade(Q('1.1300'), '2', 0), false);
  assert.equal(grade(Q('1.1302'), '1', 0), true);
  assert.equal(grade(Q('1.1302'), '1', 1), true);
  assert.equal(grade(Q('1.1302'), '-1', 1), false);
  for (const q of nya.filter((x) => x.svarstyp === 'alternativ')) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
  }
});
