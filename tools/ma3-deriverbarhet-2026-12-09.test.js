'use strict';
// Ma3c deriverbarhet (3.1529–3.1560), påfyllnad 2026-12-09.
// Talsvar med enhet, decimalsvar och svar med flera tal (tider i mängd, delsvar och parametrar i ordning).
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 deriverbarhet 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('rätta talsvar godtas', () => {
  const ratt = [['3.1530', '30'], ['3.1530', '30 kr/h'], ['3.1532', '3'], ['3.1534', '1'], ['3.1535', '-50'], ['3.1535', '−50 m/km'],
    ['3.1538', '3'], ['3.1540', '4'], ['3.1544', '0,5'], ['3.1544', '1/2'], ['3.1545', '1'], ['3.1551', '3'], ['3.1558', '3']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
});

test('fel talsvar underkänns', () => {
  const fel = [['3.1530', '25'], ['3.1530', '20'], ['3.1532', '-2'], ['3.1534', '2'], ['3.1535', '50'], ['3.1538', '1'],
    ['3.1540', '6'], ['3.1544', '2'], ['3.1545', '3'], ['3.1551', '2'], ['3.1558', '6']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('svar med flera tal', () => {
  for (const [id, v] of [['3.1529', [-1, 2, -1]], ['3.1531', [5, 8]], ['3.1533', [-6, 4]], ['3.1541', [7, 2]], ['3.1542', [10, 20]],
    ['3.1546', [0.32, 0.52]], ['3.1548', [3, 2]], ['3.1549', [4, -2, -2]], ['3.1552', [1.5, -7]], ['3.1554', [9, -16]],
    ['3.1556', [1, 2]], ['3.1557', [-0.125, 1.5]], ['3.1559', [-2, 6]], ['3.1560', [2, 1]]]) {
    v.forEach((x, i) => assert.equal(grade(Q(id), String(x).replace('.', ','), i), true, `${id}[${i}] ${x}`));
    assert.equal(grade(Q(id), String(v[0] + 1), 0), false, id);
  }
  assert.equal(grade(Q('3.1557'), '-1/8', 0), true, 'bråk');
});

test('flerval har ett rätt alternativ', () => {
  for (const q of nya.filter((q) => q.svarstyp === 'alternativ')) assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
});

test('32 nya kort', () => assert.equal(nya.length, 32));
