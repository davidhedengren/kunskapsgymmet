'use strict';
// Ma3c sinussatsen – två fall (4.795–4.826), påfyllnad 2026-12-08.
// Talsvar i grader och cm, mängdsvar och avrundade svar.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 sinussatsen_tva_fall 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('rätta talsvar godtas', () => {
  const ratt = [['4.795', '108'], ['4.796', '1'], ['4.797', '80'], ['4.798', '8'], ['4.799', '2'], ['4.800', '6'], ['4.802', '0,8'],
    ['4.805', '1'], ['4.806', '0'], ['4.808', '37,8'], ['4.809', '7,1'], ['4.810', '0'], ['4.811', '2'], ['4.812', '55,0'],
    ['4.813', '26,4'], ['4.814', '7'], ['4.815', '80,2'], ['4.816', '1'], ['4.818', '12,0'], ['4.820', '6,2'], ['4.821', '4'],
    ['4.822', '19,0'], ['4.823', '64'], ['4.824', '6,7'], ['4.825', '2,4'], ['4.826', '36,9']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
});

test('fel talsvar underkänns', () => {
  const fel = [['4.795', '72'], ['4.796', '2'], ['4.797', '100'], ['4.798', '92'], ['4.799', '1'], ['4.800', '10'], ['4.802', '0,3'],
    ['4.805', '2'], ['4.806', '2'], ['4.808', '52'], ['4.809', '8,5'], ['4.810', '1'], ['4.811', '1'], ['4.812', '125'],
    ['4.813', '86'], ['4.814', '6'], ['4.815', '40'], ['4.816', '2'], ['4.818', '5,3'], ['4.820', '12'], ['4.821', '5'],
    ['4.822', '25'], ['4.823', '100'], ['4.824', '9,5'], ['4.825', '1'], ['4.826', '53']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('mängdsvaren 4.807 och 4.819', () => {
  assert.equal(grade(Q('4.807'), '55,7', 0), true);
  assert.equal(grade(Q('4.807'), '124,3', 1), true);
  assert.equal(grade(Q('4.807'), '40', 0), false);
  assert.equal(grade(Q('4.819'), '7,5', 0), true);
  assert.equal(grade(Q('4.819'), '3,2', 1), true);
  assert.equal(grade(Q('4.819'), '5', 0), false);
});
