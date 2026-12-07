'use strict';
/* Ma3c/Ma3b exponentialmodeller, påfyllnad 2026-12-08 (Uppgiftslabbet agent/MA3_EXP_TILLAMPNINGAR_2026-12-08.md):
   rätta svar godtas med och utan enhet, fel nekas (även rimliga felräkningar), flervalen har ett rätt alternativ. */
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 exp_tillampningar 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 2.1378–2.1409', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '2.1378');
  assert.equal(nya.at(-1).id, '2.1409');
});

test('numeriska svar: rätt godtas med och utan enhet, fel nekas', () => {
  const ratt = [['2.1378', '547'], ['2.1380', '48,5'], ['2.1380', '48,5 g'], ['2.1381', '4,1'], ['2.1381', '4,1 %'], ['2.1384', '2,7'],
    ['2.1385', '90'], ['2.1385', '90 °C'], ['2.1386', '4,4 mg/l'], ['2.1387', '70,5 kPa'], ['2.1389', '49,7 %'], ['2.1390', '6,9'],
    ['2.1391', '273'], ['2.1392', '0,139'], ['2.1393', '9,6 år'], ['2.1394', '0,0296'], ['2.1395', '85,9'], ['2.1396', '12,5 min'],
    ['2.1397', '27441'], ['2.1398', '7,7 m'], ['2.1400', '-0,0834'], ['2.1401', '8870'], ['2.1402', '149'], ['2.1403', '32'],
    ['2.1404', '8,3'], ['2.1405', '1,4'], ['2.1406', '330 mg'], ['2.1407', '9,5'], ['2.1408', '15400'], ['2.1409', '2950']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1378', '300'], ['2.1380', '76,1'], ['2.1381', '4,0'], ['2.1384', '2,4'], ['2.1385', '68'], ['2.1386', '6,0'],
    ['2.1387', '96,9'], ['2.1389', '50,3'], ['2.1390', '3,5'], ['2.1391', '150'], ['2.1392', '0,4'], ['2.1393', '4,2'], ['2.1394', '0,3'],
    ['2.1395', '171,8'], ['2.1396', '8,5'], ['2.1397', '50000'], ['2.1398', '3,3'], ['2.1400', '0,0834'], ['2.1401', '7470'],
    ['2.1402', '1649'], ['2.1403', '20'], ['2.1404', '12,5'], ['2.1405', '2,9'], ['2.1406', '600'], ['2.1407', '18'], ['2.1408', '900'],
    ['2.1409', '1900']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('flerval: ett rätt alternativ som inte står först, kommentarer till fel', () => {
  const alt = nya.filter((x) => x.svarstyp === 'alternativ');
  assert.equal(alt.length, 5);
  for (const q of alt) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
    assert.ok(!q.alternativ[0].ratt, q.id);
  }
});
