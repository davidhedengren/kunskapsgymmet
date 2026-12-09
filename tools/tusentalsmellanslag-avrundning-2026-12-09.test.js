'use strict';
// Avrundade talsvar med mellanslag som tusentalsavgränsare (2026-12-09).
// "13 916" mot facit 13916,32 underkändes, fast "13916" godtogs. Exakta tal ("36 000") fungerade redan.
// Felet satt i friAvrundningRatt, som inte tog bort mellanslag mellan siffergrupper.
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
  'fysikVardesiffrorRatt', 'formelTokens', 'formelLatex', 'splitEquation', 'normalizeAnswer']) if (!c[n]) ta(n);
for (const k of ['FORMEL_FN', 'MATTEFUNKTIONER']) { const a = html.indexOf(`const ${k}=`); vm.runInContext(html.slice(a, html.indexOf(';', a) + 1), c); }
vm.runInContext('var delSvarDjup=0', c);

const kort = (facit, enhet) => ({ id: 'test', omr: 'test', t: '<p>Hur mycket är kapitalet värt?</p>', rättSvar: facit,
  svarEnhet: enhet, tolerans: 1e-9, svarFormat: 'numeriskt' });
const grade = (q, v) => c.delSvarRatt(v, q.rättSvar, q.svarEnhet, q.tolerans, q, 0, q.svarFormat);

test('avrundat tal med tusentalsmellanslag godtas, med och utan enhet', () => {
  const kr = kort(13916.32101855468, 'kr');
  for (const v of ['13916', '13916 kr', '13 916', '13 916 kr', '13 916', '13 916 kr', '13 916', '13 916,3', '13 916,32 kr'])
    assert.equal(grade(kr, v), true, JSON.stringify(v));
  const utan = kort(54854.74889976408);
  for (const v of ['54855', '54 855', '54 855', '54 854,7']) assert.equal(grade(utan, v), true, JSON.stringify(v));
  const stor = kort(1234567.4);
  for (const v of ['1 234 567', '1 234 567']) assert.equal(grade(stor, v), true, JSON.stringify(v));
});

test('fel värden underkänns fortfarande', () => {
  const kr = kort(13916.32101855468, 'kr');
  for (const v of ['13 800', '13 800 kr', '13 917', '13 9 16', '139 16', '13 916 m', '1 3916']) assert.equal(grade(kr, v), false, JSON.stringify(v));
  assert.equal(grade(kort(54854.74889976408), '54 800'), false);
});

test('exakta tal med mellanslag fungerar som förut', () => {
  const q = kort(36000, 'kr');
  for (const v of ['36 000', '36 000 kr', '36000']) assert.equal(grade(q, v), true, v);
  assert.equal(grade(q, '36 100'), false);
});
