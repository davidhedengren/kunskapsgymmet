'use strict';
// Ma2 additionsmetoden (1.1241–1.1272), påfyllnad 2026-12-09.
// Ordnade par (x, y) med och utan enhet, enstaka tal, lösningsmängd och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 additionsmetoden 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};


test('ordnade par', () => {
  const par = { '1.1241': [9, 5], '1.1242': [5, 3], '1.1243': [1, 3], '1.1246': [3, 5], '1.1247': [16, 9], '1.1250': [-2, 1],
    '1.1253': [3, -1], '1.1254': [1, -2], '1.1257': [1, 2], '1.1259': [16, 24], '1.1261': [2, -3], '1.1263': [-2, 4],
    '1.1266': [8, 3], '1.1267': [4, 5], '1.1269': [-6, -10], '1.1270': [14, 2], '1.1268': [8, 4] };
  for (const [id, [x, y]] of Object.entries(par)) {
    assert.equal(grade(Q(id), String(x).replace('.', ','), 0), true, id + ' x');
    assert.equal(grade(Q(id), String(y).replace('.', ','), 1), true, id + ' y');
    assert.equal(grade(Q(id), String(y), 0), x === y, id + ' byter plats');
  }
  assert.equal(grade(Q('1.1255'), '0,5', 0), true); assert.equal(grade(Q('1.1255'), '1/2', 0), true);
  assert.equal(grade(Q('1.1255'), '1,5', 1), true); assert.equal(grade(Q('1.1255'), '1,5', 0), false);
  assert.equal(grade(Q('1.1260'), '2,5', 1), true); assert.equal(grade(Q('1.1260'), '5/2', 1), true);
  assert.equal(grade(Q('1.1260'), '-2,5', 1), false);
});

test('par med enhet', () => {
  assert.equal(grade(Q('1.1252'), '30 kr', 0), true); assert.equal(grade(Q('1.1252'), '15', 1), true);
  assert.equal(grade(Q('1.1264'), '25', 0), true); assert.equal(grade(Q('1.1264'), '20 kr', 1), true);
  assert.equal(grade(Q('1.1264'), '25', 1), false);
  assert.equal(grade(Q('1.1268'), '8 liter', 0), true); assert.equal(grade(Q('1.1268'), '4', 1), true);
  assert.equal(grade(Q('1.1270'), '14 km/h', 0), true); assert.equal(grade(Q('1.1270'), '2', 1), true);
  assert.equal(grade(Q('1.1270'), '16', 0), false);
});

test('enstaka tal och lösningsmängd', () => {
  const ratt = [['1.1245', '3'], ['1.1248', '-6'], ['1.1251', '-3'], ['1.1258', '-4'], ['1.1265', '4'], ['1.1272', '47']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1245', '-3'], ['1.1248', '6'], ['1.1251', '3'], ['1.1258', '4'], ['1.1265', '-4'], ['1.1272', '74']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  assert.equal(grade(Q('1.1271'), '-2', 0), true); assert.equal(grade(Q('1.1271'), '2', 1), true);
});

test('flerval', () => {
  for (const id of ['1.1244', '1.1249', '1.1256', '1.1262']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
  }
});

test('32 nya kort', () => assert.equal(nya.length, 32));
