'use strict';
/* Ma3 derivata_exponential, påfyllnad 2026-12-07 (Uppgiftslabbet agent/MA3_DERIVATA_EXPONENTIAL_2026-12-07.md):
   rätta svar godtas med och utan enhet och med rimlig avrundning, fel nekas, svaren med två delar är ordnade. */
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 derivata exponential 2026-12-07');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('28 kort 2.1318–2.1345', () => {
  assert.equal(nya.length, 28);
  assert.equal(nya[0].id, '2.1318');
  assert.equal(nya.at(-1).id, '2.1345');
});

test('rätta svar godtas, fel nekas', () => {
  const ratt = [['2.1318', '5,52'], ['2.1318', '5,5'], ['2.1319', '1,39'], ['2.1320', '150'], ['2.1321', '800'], ['2.1321', '800 kr'],
    ['2.1322', '21'], ['2.1322', '21 mg'], ['2.1323', '0,25'], ['2.1325', '8'], ['2.1326', '3'], ['2.1327', '0,15'], ['2.1328', '-2'],
    ['2.1329', '0,05'], ['2.1330', '2000'], ['2.1331', '0,5'], ['2.1332', '1,31'], ['2.1333', '-1'], ['2.1334', '0,5'], ['2.1336', '3'],
    ['2.1338', '201'], ['2.1338', '201,25'], ['2.1341', '2'], ['2.1342', '1100'], ['2.1342', '1104'], ['2.1343', '9'], ['2.1344', '1'],
    ['2.1345', '0,25']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1318', '8'], ['2.1319', '4'],['2.1320', '500'], ['2.1321', '40000'], ['2.1322', '150'], ['2.1323', '4'],
    ['2.1325', '32'], ['2.1326', '6'], ['2.1327', '6,7'], ['2.1328', '2'], ['2.1330', '180'], ['2.1331', '1,5'], ['2.1332', '0,91'],
    ['2.1333', '-4'], ['2.1334', '25'], ['2.1336', '2'], ['2.1338', '40,25'], ['2.1341', '8'], ['2.1342', '1600'], ['2.1343', '6'],
    ['2.1344', '3'], ['2.1345', '1,5']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade svar: differenskvot och tabelluckor', () => {
  for (const [id, a, b2] of [['2.1337', '5,547', '0,693'], ['2.1339', '2,4', '30']]) {
    assert.equal(grade(Q(id), a, 0), true, id);
    assert.equal(grade(Q(id), b2, 1), true, id);
    assert.equal(grade(Q(id), b2, 0), false, id);
  }
  assert.equal(grade(Q('2.1337'), '5,55', 0), true);
  assert.equal(grade(Q('2.1337'), '0,69', 1), true);
});
