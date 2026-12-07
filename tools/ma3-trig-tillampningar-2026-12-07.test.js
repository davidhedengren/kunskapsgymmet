'use strict';
/* Ma3c trigonometriska tillämpningar, påfyllnad 2026-12-07 (Uppgiftslabbet agent/MA3_TRIG_TILLAMPNINGAR_2026-12-07.md):
   rätta svar godtas med och utan enhet och med rimlig avrundning, två möjliga sidor i valfri ordning, flerval; fel nekas. */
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 trig_tillampningar 2026-12-07');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};
const mangd = (t, svar) => {
  const kvar = t.rättSvar.map((_, i) => i);
  for (const v of svar) {
    const j = kvar.findIndex((i) => grade(t, v, i));
    if (j < 0) return false;
    kvar.splice(j, 1);
  }
  return kvar.length === 0;
};

test('32 kort 4.635–4.666', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '4.635');
  assert.equal(nya.at(-1).id, '4.666');
});

test('enkla svar: rätt godtas med och utan enhet, fel nekas', () => {
  const ratt = [['4.635', '8,68'], ['4.635', '8,7 m²'], ['4.636', '10,58'], ['4.636', '10,6 cm'], ['4.638', '585'], ['4.641', '33,3 m'],
    ['4.645', '0,5'], ['4.647', '36,87'], ['4.647', '36,9°'], ['4.650', '576'], ['4.650', '576 m'], ['4.654', '1,09'], ['4.658', '2927'],
    ['4.659', '71,4'], ['4.660', '8,50'], ['4.661', '143,1'], ['4.662', '66,6'], ['4.663', '1649'], ['4.664', '4,10 km'], ['4.666', '10'],
    ['4.666', '10 cm']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['4.635', '17,4'], ['4.636', '11,6'], ['4.638', '338'], ['4.641', '22,3'], ['4.645', '2'], ['4.647', '53,1'], ['4.650', '432'],
    ['4.658', '4250'], ['4.659', '96,1'], ['4.660', '6,90'], ['4.661', '36,9'], ['4.664', '4,24'], ['4.666', '15']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('två möjliga sidor i valfri ordning', () => {
  assert.equal(mangd(Q('4.665'), ['6,01', '21,26']), true);
  assert.equal(mangd(Q('4.665'), ['21,26', '6,01']), true);
  assert.equal(mangd(Q('4.665'), ['6,01', '15,62']), false);
});

test('flerval har ett rätt alternativ med kommentarer på de fel', () => {
  for (const q of nya.filter((x) => x.svarstyp === 'alternativ')) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
  }
});
