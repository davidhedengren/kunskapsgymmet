'use strict';
// Ma3c gränsvärden (1.1496–1.1527), påfyllnad 2026-12-09.
// Talsvar (heltal, bråk, decimaltal, enheter), deluppgifter i kedjan a → b → c och flerval.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 gransvarde 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('rätta talsvar godtas', () => {
  const ratt = [['1.1497', '-8'], ['1.1500', '9'], ['1.1501', '21'], ['1.1501', '21 °C'], ['1.1504', '−11'], ['1.1505', '-4'],
    ['1.1506', '55'], ['1.1506', '55 m/s'], ['1.1507', '-1,5'], ['1.1507', '-3/2'], ['1.1511', '0,75'], ['1.1511', '3/4'],
    ['1.1512', '2,5'], ['1.1513', '35'], ['1.1513', '35 kr'], ['1.1514', '90'], ['1.1514', '90 %'], ['1.1518', '1/3'],
    ['1.1520', '2/3'], ['1.1522', '1/8'], ['1.1522', '0,125'], ['1.1525', '3000'], ['1.1526', '27'], ['1.1527', '3,5'], ['1.1527', '7/2']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
});

test('fel talsvar underkänns', () => {
  const fel = [['1.1497', '8'], ['1.1500', '8'], ['1.1501', '91'], ['1.1505', '4'], ['1.1506', '0'], ['1.1507', '1,5'],
    ['1.1511', '3'], ['1.1512', '10'], ['1.1513', '3035'], ['1.1514', '30'], ['1.1518', '3'], ['1.1520', '2'], ['1.1525', '300'],
    ['1.1526', '0'], ['1.1527', '7']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('svar med flera tal och deluppgifter', () => {
  for (const [id, v] of [['1.1496', [13, -3, -2]], ['1.1499', [-2, -5]], ['1.1502', [5, 4]], ['1.1510', [4, -4]], ['1.1517', [2, -1]],
    ['1.1524', [-2, 10]]]) {
    v.forEach((x, i) => assert.equal(grade(Q(id), String(x), i), true, `${id}[${i}] ${x}`));
    assert.equal(grade(Q(id), String(v[0] + 1), 0), false, id);
  }
  for (const id of ['1.1496', '1.1499', '1.1502', '1.1510', '1.1517']) {
    const q = Q(id);
    assert.equal(q.spelDelning, 'deluppgifter', id);
    assert.equal(q.spelDelar.length, q.rättSvar.length, id);
    assert.ok(q.spelIntro && q.t.startsWith(q.spelIntro), id);
  }
});

test('flerval har ett rätt alternativ', () => {
  for (const q of nya.filter((q) => q.svarstyp === 'alternativ')) assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
});

test('32 nya kort', () => assert.equal(nya.length, 32));
