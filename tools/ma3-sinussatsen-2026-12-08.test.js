'use strict';
/* Ma3c sinussatsen, påfyllnad 2026-12-08 (Uppgiftslabbet agent/MA3_SINUSSATSEN_2026-12-08.md):
   rätta svar godtas med och utan enhet, vinklar med och utan gradtecken, exakta rotuttryck och flerval; fel nekas. */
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
/* Algebramotorn (nerdamer) laddas från nätet i appen. Här ersätts algebraisktLika av en numerisk jämförelse,
   som för konstanta rotuttryck avgör samma sak: har uttrycken samma värde? */
const tillJs = (s) => String(s).replace(/,/g, '.').replace(/\s/g, '').replace(/√(\d+)/g, 'sqrt($1)')
  .replace(/sqrt/g, 'Math.sqrt').replace(/(\d|\))(?=[M(])/g, '$1*');
vm.runInContext('var delSvarDjup=0', c);
c.algebraisktLika = (a, b2) => {
  try { return Math.abs(Function('return ' + tillJs(a))() - Function('return ' + tillJs(b2))()) < 1e-9; } catch (_) { return false; }
};
const b = { window: {} };
vm.runInNewContext(fs.readFileSync('uppgiftermato1.js', 'utf8'), b);
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 sinussatsen 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 4.731–4.762', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '4.731');
  assert.equal(nya.at(-1).id, '4.762');
});

test('numeriska svar och vinklar: rätt godtas med och utan enhet, fel nekas', () => {
  const ratt = [['4.731', '13,5'], ['4.731', '13,5 cm'], ['4.732', '8,6'], ['4.733', '55'], ['4.733', '55°'], ['4.735', '0,4'],
    ['4.736', '3,4 m'], ['4.737', '10,9'], ['4.739', '15,5 m'], ['4.740', '30°'], ['4.741', '10,1 km'], ['4.742', '7,1'],
    ['4.743', '6,7 cm'], ['4.744', '38,8°'], ['4.745', '7,6'], ['4.746', '307'], ['4.746', '307 m'], ['4.748', '8,7'], ['4.749', '9,7 cm'],
    ['4.750', '6,9'], ['4.752', '45'], ['4.753', '6,4'], ['4.754', '34,3 m'], ['4.755', '28,6'], ['4.757', '5,4 km'], ['4.758', '168'],
    ['4.759', '12,3'], ['4.760', '6,5 cm'], ['4.761', '3,7']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['4.731', '6,0'], ['4.732', '4,2'], ['4.733', '125'], ['4.735', '0,5'], ['4.736', '4,8'], ['4.737', '4,5'], ['4.739', '7,8'],
    ['4.740', '60'], ['4.741', '14,2'], ['4.742', '3,5'], ['4.743', '15,0'], ['4.744', '51,2'], ['4.745', '7,1'], ['4.746', '400'],
    ['4.748', '2,9'], ['4.749', '3,7'], ['4.750', '5,2'], ['4.752', '135'], ['4.753', '22,6'], ['4.754', '41,9'], ['4.755', '33,0'],
    ['4.757', '3,0'], ['4.758', '120'], ['4.759', '10,7'], ['4.760', '8,3'], ['4.761', '7,3']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('exakta rotuttryck och flerval', () => {
  const ratt = [['4.751', '3*sqrt(6)'], ['4.751', 'sqrt(54)'], ['4.756', 'sqrt(3)'], ['4.762', '4*sqrt(3)'], ['4.762', 'sqrt(48)']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['4.751', '6*sqrt(6)'], ['4.751', '3*sqrt(2)'], ['4.756', '2'], ['4.762', '8*sqrt(3)'], ['4.762', '4']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  for (const q of nya.filter((x) => x.svarstyp === 'alternativ')) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
    assert.ok(!q.alternativ[0].ratt, q.id);
  }
});
