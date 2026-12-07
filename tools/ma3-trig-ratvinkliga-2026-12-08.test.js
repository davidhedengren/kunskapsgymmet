'use strict';
/* Ma3c trigonometri i rätvinkliga trianglar, påfyllnad 2026-12-08 (Uppgiftslabbet agent/MA3_TRIG_RATVINKLIGA_2026-12-08.md):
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 trig_ratvinkliga 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 4.699–4.730', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '4.699');
  assert.equal(nya.at(-1).id, '4.730');
});

test('numeriska svar och vinklar: rätt godtas med och utan enhet, fel nekas', () => {
  const ratt = [['4.699', '0,8'], ['4.700', '0,4'], ['4.701', '30'], ['4.701', '30°'], ['4.702', '6,4'], ['4.702', '6,4 cm'],
    ['4.703', '23,0 m'], ['4.704', '22,0°'], ['4.705', '1'], ['4.708', '1,4'], ['4.709', '3 cm'], ['4.710', '42'], ['4.710', '42 cm'],
    ['4.711', '178 m'], ['4.712', '86,6'], ['4.713', '20,1°'], ['4.714', '53,1'], ['4.715', '2,3 m'], ['4.717', '0,5'],
    ['4.720', '10,5'], ['4.720', '10,5 %'], ['4.721', '29,7'], ['4.722', '8,2'], ['4.723', '6,9 cm'], ['4.725', '20'], ['4.725', '20 m'],
    ['4.727', '18,2'], ['4.729', '10,1'], ['4.729', '10,1°'], ['4.730', '13,3 m']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['4.699', '0,6'], ['4.700', '2,5'], ['4.701', '60'], ['4.702', '7,7'], ['4.703', '19,3'], ['4.704', '68,0'], ['4.705', '0'],
    ['4.708', '3,8'], ['4.709', '5,2'], ['4.710', '6'], ['4.711', '25'], ['4.712', '18,4'], ['4.713', '18,9'], ['4.714', '36,9'],
    ['4.715', '8,8'], ['4.717', '0,87'], ['4.720', '0,1'], ['4.721', '60,3'], ['4.722', '20,2'], ['4.723', '3,5'], ['4.725', '11,25'],
    ['4.727', '6,2'], ['4.729', '75,5'], ['4.730', '25,98']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('exakta rotuttryck och flerval', () => {
  const ratt = [['4.716', '5*sqrt(2)'], ['4.716', '5sqrt(2)'], ['4.716', 'sqrt(50)'], ['4.718', 'sqrt(3)'], ['4.724', '25*sqrt(3)/2'],
    ['4.726', '3*sqrt(3)'], ['4.726', 'sqrt(27)'], ['4.728', '6*sqrt(3)']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['4.716', '5'], ['4.716', '10'], ['4.718', '1/sqrt(3)'], ['4.724', '25*sqrt(3)'], ['4.726', '3'], ['4.728', '3*sqrt(3)']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  for (const q of nya.filter((x) => x.svarstyp === 'alternativ')) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
    assert.ok(!q.alternativ[0].ratt, q.id);
  }
});
