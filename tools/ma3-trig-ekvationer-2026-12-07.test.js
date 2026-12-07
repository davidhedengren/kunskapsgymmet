'use strict';
/* Ma3c trigonometriska ekvationer, påfyllnad 2026-12-07 (Uppgiftslabbet agent/MA3_TRIG_EKVATIONER_2026-12-07.md):
   rätta svar godtas med och utan enhet, vinklar med och utan gradtecken, mängder i valfri ordning, ordnade svar och flerval; fel nekas. */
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 trig_ekvationer 2026-12-07');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 4.667–4.698', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '4.667');
  assert.equal(nya.at(-1).id, '4.698');
});

test('enkla vinkelsvar: rätt godtas med och utan gradtecken, fel nekas', () => {
  const ratt = [['4.668', '90'], ['4.668', '90°'], ['4.670', '2'], ['4.671', '0'], ['4.672', '180'], ['4.674', '30°'], ['4.675', '60'],
    ['4.677', '53,1'], ['4.677', '53,1°'], ['4.678', '180'], ['4.679', '306,9'], ['4.680', '270'], ['4.693', '120'], ['4.694', '14,5'],
    ['4.696', '23,1'], ['4.698', '225°']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['4.668', '270'], ['4.670', '1'], ['4.671', '2'], ['4.672', '0'], ['4.674', '60'], ['4.675', '30'], ['4.677', '36,9'],
    ['4.678', '0'], ['4.679', '233,1'], ['4.680', '90'], ['4.693', '240'], ['4.694', '75,5'], ['4.696', '53,1'], ['4.698', '45']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('mängder i valfri ordning och ordnade svar', () => {
  const mangd = [['4.667', ['210', '330']], ['4.669', ['0', '180']], ['4.676', ['30', '150']], ['4.681', ['26,7', '153,3']],
    ['4.682', ['104,5', '255,5']], ['4.683', ['30', '330']], ['4.685', ['20', '160']], ['4.686', ['120', '240']], ['4.687', ['45,6', '314,4']],
    ['4.688', ['138,6', '221,4']], ['4.689', ['228,6', '311,4']], ['4.690', ['113,6', '246,4']], ['4.691', ['30', '150', '390', '510']],
    ['4.692', ['60', '120']], ['4.695', ['0', '60', '180', '300']]];
  for (const [id, v] of mangd) {
    const q = Q(id);
    v.forEach((x, i) => assert.equal(grade(q, x, i), true, id + ' ' + x));
    assert.equal(grade(q, '1000', 0), false, id);
  }
  assert.equal(grade(Q('4.697'), '6', 0), true);
  assert.equal(grade(Q('4.697'), '30', 1), true);
  assert.equal(grade(Q('4.697'), '150', 1), false);
  for (const q of nya.filter((x) => x.svarstyp === 'alternativ')) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
  }
});
