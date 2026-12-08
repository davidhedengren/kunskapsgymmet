'use strict';
// Ma3c optimering, fler_extremvarde (3.1497–3.1528), påfyllnad 2026-12-08.
// Talsvar, svar med enhet och ordnade svar i två delar.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 fler_extremvarde 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i x (med e^(...) som exp). */

test('rätta talsvar godtas', () => {
  const ratt = [['3.1497', '15'], ['3.1498', '40'], ['3.1500', '7'], ['3.1501', '20'], ['3.1502', '25'], ['3.1502', '25 °C'], ['3.1504', '15'],
    ['3.1505', '50'], ['3.1505', '50 kr'], ['3.1506', '100'], ['3.1507', '45'], ['3.1509', '225'], ['3.1510', '21,1'], ['3.1510', '21,1 m'],
    ['3.1511', '150'], ['3.1512', '6'], ['3.1513', '-2'], ['3.1514', '200'], ['3.1515', '350'], ['3.1516', '300'], ['3.1517', '8'],
    ['3.1519', '100'], ['3.1520', '1024'], ['3.1521', '600'], ['3.1522', '250'], ['3.1524', '9'], ['3.1525', '18'], ['3.1527', '32'],
    ['3.1528', '2000']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
});

test('fel talsvar underkänns', () => {
  const fel = [['3.1497', '60'], ['3.1498', '90'], ['3.1500', '2'], ['3.1501', '40'], ['3.1502', '4'], ['3.1504', '6'], ['3.1505', '2500'],
    ['3.1506', '10'], ['3.1507', '300'], ['3.1509', '25'], ['3.1510', '2'], ['3.1511', '45000'], ['3.1512', '-3'], ['3.1513', '2'],
    ['3.1514', '10'], ['3.1515', '30'], ['3.1516', '10'], ['3.1517', '4'], ['3.1519', '5'], ['3.1520', '4'], ['3.1521', '20'],
    ['3.1522', '5'], ['3.1524', '5'], ['3.1525', '200'], ['3.1527', '2'], ['3.1528', '2200']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade svar i två delar', () => {
  assert.equal(grade(Q('3.1523'), '1', 0), true); assert.equal(grade(Q('3.1523'), '2', 1), true);
  assert.equal(grade(Q('3.1523'), '2', 0), false);
  assert.equal(grade(Q('3.1526'), '12', 0), true); assert.equal(grade(Q('3.1526'), '-16', 1), true);
  assert.equal(grade(Q('3.1526'), '16', 1), false); assert.equal(grade(Q('3.1526'), '2', 0), false);
});

test('32 nya kort', () => assert.equal(nya.length, 32));
