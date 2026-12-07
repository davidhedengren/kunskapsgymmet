'use strict';
/* Ma3 andraderivatan, påfyllnad 2026-12-07 (Uppgiftslabbet agent/MA3_ANDRADERIVATAN_2026-12-07.md):
   rätta svar godtas med och utan enhet och med rimlig avrundning, fel nekas. */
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
vm.runInNewContext(fs.readFileSync('uppgiftermato1.js', 'utf8'), b);
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 andraderivatan 2026-12-07');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v) => c.delSvarRatt(v, t.rättSvar, t.svarEnhet, t.tolerans, t, 0, t.svarFormat);

test('28 kort 3.1405–3.1432', () => {
  assert.equal(nya.length, 28);
  assert.equal(nya[0].id, '3.1405');
  assert.equal(nya.at(-1).id, '3.1432');
});

test('rätta svar godtas, fel nekas', () => {
  const ratt = [['3.1405', '12'], ['3.1406', '10'], ['3.1407', '-6'], ['3.1408', '11'], ['3.1409', '6'], ['3.1409', '6 m/s²'],
    ['3.1409', '6 m/s^2'], ['3.1411', '-1,5'], ['3.1411', '-1.5'], ['3.1412', '2'], ['3.1412', 'x=2'], ['3.1413', '2'], ['3.1415', '0'],
    ['3.1417', '17'], ['3.1419', '-1'], ['3.1421', '2'], ['3.1421', 'a=2'], ['3.1422', '-0,125'], ['3.1422', '-1/8'], ['3.1423', '0,25'],
    ['3.1423', '1/4'], ['3.1424', '10'], ['3.1425', '-6'], ['3.1426', '1'], ['3.1428', '4'], ['3.1429', '-6'], ['3.1431', '5'], ['3.1432', '12']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['3.1405', '4'], ['3.1406', '70'], ['3.1407', '6'], ['3.1408', '2'], ['3.1409', '3'], ['3.1411', '1,5'], ['3.1412', '-2'],
    ['3.1415', '7'], ['3.1419', '1'], ['3.1421', '6'], ['3.1422', '0,125'], ['3.1423', '-0,25'], ['3.1425', '6'], ['3.1428', '3'],
    ['3.1429', '6'], ['3.1432', '6']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});
