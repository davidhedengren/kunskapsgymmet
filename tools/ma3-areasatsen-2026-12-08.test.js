'use strict';
// Ma3c areasatsen (4.763–4.794), påfyllnad 2026-12-08.
// Talsvar med och utan enhet, vinklar i grader och tvåsvarskort.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 areasatsen 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 4.763–4.794', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '4.763');
  assert.equal(nya.at(-1).id, '4.794');
});

test('talsvar: rätt godtas med och utan enhet, fel nekas', () => {
  const ratt = [['4.763', '20,1'], ['4.763', '20,1 cm²'], ['4.765', '12'], ['4.766', '7,0 m²'], ['4.767', '80'], ['4.768', '62,4'],
    ['4.769', '0,5'], ['4.770', '17,5'], ['4.772', '250 cm²'], ['4.773', '2'], ['4.776', '53,1'], ['4.776', '53,1°'], ['4.777', '8,2 cm'],
    ['4.778', '10,6'], ['4.780', '48'], ['4.781', '1,73'], ['4.782', '5,8'], ['4.783', '150'], ['4.785', '56,4'], ['4.786', '17,3'],
    ['4.787', '6'], ['4.788', '300'], ['4.789', '7,1'], ['4.792', '50,7'], ['4.793', '5,33'], ['4.794', '3,140']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['4.763', '40,2'], ['4.765', '-20,8'], ['4.767', '40'], ['4.768', '72'], ['4.769', '2'], ['4.772', '500'],
    ['4.773', '3'], ['4.776', '36,9'], ['4.777', '4,1'], ['4.778', '1064'], ['4.780', '96'], ['4.782', '6,9'], ['4.783', '30'],
    ['4.785', '33,6'], ['4.787', '12'], ['4.788', '150'], ['4.789', '5'], ['4.792', '101,5'], ['4.793', '4'], ['4.794', '3,14159']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('tvåsvarskorten 4.790 och 4.791', () => {
  assert.equal(grade(Q('4.790'), '45', 0), true);
  assert.equal(grade(Q('4.790'), '135', 1), true);
  assert.equal(grade(Q('4.790'), '60', 0), false);
  assert.equal(grade(Q('4.791'), '7,21', 0), true);
  assert.equal(grade(Q('4.791'), '12,17', 1), true);
  assert.equal(grade(Q('4.791'), '8,5', 0), false);
});

test('flerval: ett rätt alternativ som inte står först, kommentarer till fel', () => {
  const q = Q('4.764');
  assert.equal(q.alternativ.filter((a) => a.ratt).length, 1);
  assert.ok(!q.alternativ[0].ratt);
  for (const a of q.alternativ) if (!a.ratt) assert.ok(a.kommentar);
});
