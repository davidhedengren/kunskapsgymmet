'use strict';
// Ma3c polynom (1.1400–1.1431), påfyllnad 2026-12-08.
// Talsvar, tvåsvarskort och uttryckssvarens format.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 polynom 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 1.1400–1.1431', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '1.1400');
  assert.equal(nya.at(-1).id, '1.1431');
});

test('uttryckssvar har formatet uttryck och inga LaTeX-tecken', () => {
  const ut = nya.filter((q) => q.svarstyp === 'uttryck');
  assert.equal(ut.length, 3);
  for (const q of ut) { assert.equal(q.svarFormat, 'uttryck', q.id); assert.ok(!q.rättSvar.includes(String.fromCharCode(92)), q.id); }
});

test('talsvar: rätt godtas, fel nekas', () => {
  const ratt = [['1.1400', '5'], ['1.1401', '8'], ['1.1402', '-2'], ['1.1403', '-1'], ['1.1404', '5'], ['1.1405', '1'], ['1.1407', '500'],
    ['1.1407', '500 kr'], ['1.1408', '5'], ['1.1409', '2'], ['1.1410', '2'], ['1.1411', '6'], ['1.1413', '-3'], ['1.1415', '4'],
    ['1.1416', '6'], ['1.1417', '4'], ['1.1418', '6,2'], ['1.1418', '6,2 m'], ['1.1421', '-1'], ['1.1423', '3'], ['1.1424', '-8'],
    ['1.1425', '8'], ['1.1426', '-100'], ['1.1427', '-3'], ['1.1428', '26'], ['1.1429', '2'], ['1.1430', '9'], ['1.1431', '-12']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1400', '2'], ['1.1401', '0'], ['1.1402', '-4'], ['1.1403', '1'], ['1.1404', '-3'], ['1.1405', '2'], ['1.1407', '1300'],
    ['1.1409', '3'], ['1.1410', '0'], ['1.1411', '3'], ['1.1413', '3'], ['1.1415', '2'], ['1.1416', '4'], ['1.1417', '-4'],
    ['1.1418', '25,8'], ['1.1421', '3'], ['1.1423', '-3'], ['1.1424', '8'], ['1.1425', '4'], ['1.1426', '100'], ['1.1427', '12'],
    ['1.1428', '30'], ['1.1429', '-2'], ['1.1430', '4'], ['1.1431', '12']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('tvåsvarskorten 1.1414 och 1.1422', () => {
  assert.equal(grade(Q('1.1414'), '0', 0), true);
  assert.equal(grade(Q('1.1414'), '4', 1), true);
  assert.equal(grade(Q('1.1414'), '3', 0), false);
  assert.equal(grade(Q('1.1422'), '3', 0), true);
  assert.equal(grade(Q('1.1422'), '1', 1), true);
  assert.equal(grade(Q('1.1422'), '-3', 0), false);
});
