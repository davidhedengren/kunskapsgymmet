'use strict';
/* Ma3c trigonometriska ekvationer, påfyllnad 2026-12-09 (Uppgiftslabbet agent/MA3_TRIG_EKVATIONER_2026-12-09.md):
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 trig_ekvationer 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 4.891–4.922', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '4.891');
  assert.equal(nya.at(-1).id, '4.922');
});

test('enkla vinkelsvar: rätt godtas med och utan gradtecken, fel nekas', () => {
  const ratt = [['4.894', '3'], ['4.895', '45'], ['4.895', '45°'], ['4.896', '17,5'], ['4.896', '17,5°'], ['4.899', '140'],
    ['4.900', '33,7'], ['4.921', '40°'], ['4.922', '135']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['4.894', '2'], ['4.895', '135'], ['4.896', '162,5'], ['4.899', '220'], ['4.900', '56,3'], ['4.921', '140'], ['4.922', '315']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('mängder och deluppgifter', () => {
  const mangd = [['4.891', ['60', '135', '150']], ['4.892', ['-135', '135']], ['4.893', ['0', '360']], ['4.901', ['150', '240', '210']],
    ['4.902', ['23,6', '81,4', '53,1']], ['4.903', ['135', '315']], ['4.904', ['66,4', '293,6']], ['4.905', ['191,5', '348,5']],
    ['4.906', ['58,2', '121,8']], ['4.907', ['48,2', '311,8']], ['4.908', ['48,6', '131,4']], ['4.910', ['70', '290']],
    ['4.911', ['60', '300', '420', '660']], ['4.912', ['63,4', '243,4']], ['4.913', ['203,6', '336,4']], ['4.914', ['-60', '60']],
    ['4.915', ['128,7', '231,3']], ['4.916', ['26,6', '206,6']], ['4.918', ['0', '30', '150', '180']], ['4.919', ['45', '135', '225', '315']],
    ['4.920', ['1', '5']]];
  for (const [id, v] of mangd) {
    const q = Q(id);
    v.forEach((x, i) => assert.equal(grade(q, x, i), true, id + ' ' + x));
    assert.equal(grade(q, '1000', 0), false, id);
  }
  assert.equal(grade(Q('4.904'), '66,4°', 0), true);
  assert.equal(grade(Q('4.920'), '5 h', 1), true);
  for (const id of ['4.891', '4.901', '4.902']) {
    const q = Q(id);
    assert.equal(q.spelDelning, 'deluppgifter', id);
    assert.ok(q.spelIntro && q.t.startsWith(q.spelIntro), id);
  }
  for (const q of nya.filter((x) => x.svarstyp === 'alternativ')) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
  }
});
