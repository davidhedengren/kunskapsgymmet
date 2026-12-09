'use strict';
/* Ma3 geometriska summor, påfyllnad 2026-12-09 (Uppgiftslabbet agent/MA3_GEOMETRISKA_SUMMOR_2026-12-09.md):
   rätta svar godtas med och utan enhet, ordnade svar, deluppgifter och flerval; fel nekas. */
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 geometriska_summor 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 4.923–4.954', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '4.923');
  assert.equal(nya.at(-1).id, '4.954');
});

test('talsvar: rätt godtas, fel nekas', () => {
  const ratt = [['4.923', '-2'], ['4.924', '192'], ['4.926', '162'], ['4.927', '40'], ['4.927', '40 kr'], ['4.928', '315'], ['4.929', '85'],
    ['4.932', '0,9'], ['4.933', '61'], ['4.935', '5474,86'], ['4.935', '5475 kr'], ['4.936', '9059'], ['4.937', '127'], ['4.938', '41,5625'],
    ['4.938', '41,56'], ['4.939', '11'], ['4.940', '63'], ['4.942', '1533'], ['4.943', '9,86'], ['4.943', '9,86 m'], ['4.944', '1456'],
    ['4.945', '12'], ['4.946', '-7'], ['4.947', '285'], ['4.947', '285 mg'], ['4.949', '6552'], ['4.951', '8329,09'], ['4.951', '8330 kr'],
    ['4.952', '18'], ['4.953', '1,5'], ['4.954', '9']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['4.923', '2'], ['4.924', '96'], ['4.926', '54'], ['4.927', '27'], ['4.928', '75'], ['4.929', '64'], ['4.932', '0,1'],
    ['4.933', '-61'], ['4.935', '5100'], ['4.936', '14000'], ['4.937', '128'], ['4.938', '15,19'], ['4.939', '5'], ['4.940', '64'],
    ['4.942', '1536'], ['4.943', '12'], ['4.944', '1452'], ['4.945', '11'], ['4.946', '6'], ['4.947', '200'], ['4.949', '6534'],
    ['4.951', '7800'], ['4.952', '17'], ['4.953', '2,5'], ['4.954', '8']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('flera svar, deluppgifter och flerval', () => {
  for (const [id, v] of [['4.930', ['6', '2', '5']], ['4.934', ['1100', '1331', '4641']], ['4.941', ['1215', '1820', '8']], ['4.950', ['5', '2']]]) {
    const q = Q(id);
    v.forEach((x, i) => assert.equal(grade(q, x, i), true, id + ' ' + x));
    assert.equal(grade(q, '1000', 0), false, id);
  }
  assert.equal(grade(Q('4.950'), '2', 0), false, 'a och k i fel fält');
  for (const id of ['4.934', '4.941']) {
    const q = Q(id);
    assert.equal(q.spelDelning, 'deluppgifter', id);
    assert.ok(q.spelIntro && q.t.startsWith(q.spelIntro), id);
  }
  for (const q of nya.filter((x) => x.svarstyp === 'alternativ')) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
  }
});
