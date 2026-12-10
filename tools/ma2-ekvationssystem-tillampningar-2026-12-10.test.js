'use strict';
// Ma2 ekvationssystem i tillämpningar (1.1657–1.1688), påfyllnad 2026-12-10 (omgång 38).
// Talpar med och utan enhet, enskilda talsvar, negativa svar och flerval rättas med appens rättning.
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
  'fysikVardesiffrorRatt', 'formelTokens', 'formelLatex', 'splitEquation', 'normalizeAnswer', 'forenklatPolynom', 'sammaForenkladePolynom', 'kvadratkompletteratSvarRatt', 'talLika', 'intervallAv', 'sammaIntervall', 'textNyckel', 'olikhetsDelar']) if (!c[n]) ta(n);
for (const k of ['FORMEL_FN', 'MATTEFUNKTIONER', 'SPEGLA']) { const a = html.indexOf(`const ${k}=`); vm.runInContext(html.slice(a, html.indexOf(';', a) + 1), c); }
vm.runInContext('var delSvarDjup=0', c);
const b = { window: {} };
vm.runInNewContext(fs.readFileSync('uppgifterma2.js', 'utf8'), b);
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 ekvationssystem tillampningar 2026-12-10');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 nya kort finns', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '1.1657'); assert.equal(nya[31].id, '1.1688');
});

test('ordnade svar godtas med och utan enhet, del för del', () => {
  for (const [id, svar, fel] of [['1.1658', [['40', '40 kr'], ['50', '50 kr']], ['50', '40']], ['1.1659', [['19', '19 dm'], ['12', '12 dm']], ['12', '7']],
    ['1.1660', [['20', '20 mil'], ['400', '400 kr']], ['400', '20']], ['1.1661', [['12'], ['48']], ['48', '12']],
    ['1.1663', [['12', '12 kr'], ['17', '17 kr']], ['17', '12']], ['1.1664', [['6', '6 km/h'], ['2', '2 km/h']], ['2', '4']],
    ['1.1665', [['11'], ['7']], ['7', '11']], ['1.1667', [['13', '13 m'], ['8', '8 m']], ['8', '13']], ['1.1668', [['65', '65 kr'], ['40', '40 kr']], ['40', '65']],
    ['1.1669', [['14'], ['16']], ['16', '14']], ['1.1670', [['5', '5 liter'], ['1', '1 liter']], ['1', '5']],
    ['1.1671', [['810', '810 km/h'], ['90', '90 km/h']], ['900', '720']], ['1.1674', [['34'], ['30']], ['30', '34']],
    ['1.1676', [['1,6', '1,60', '1,6 kr'], ['160', '160 kr']], ['240', '1,6']], ['1.1677', [['5'], ['10']], ['10', '5']],
    ['1.1678', [['11', '11 år'], ['29', '29 år']], ['29', '11']], ['1.1679', [['180', '180 kr'], ['110', '110 kr']], ['144', '99']],
    ['1.1680', [['300'], ['240']], ['240', '300']], ['1.1681', [['54', '54 min'], ['36', '36 min']], ['0,9', '0,6']],
    ['1.1687', [['20', '20 km'], ['60', '60 kr']], ['25', '15']], ['1.1688', [['60', '60 s'], ['120', '120 s']], ['24', '40']]]) {
    const q = Q(id);
    assert.equal(q.svarsstruktur, 'ordnad', id);
    svar.forEach((rs, i) => { for (const r of rs) assert.equal(grade(q, r, i), true, `${id} del ${i}: ${r}`); });
    fel.forEach((f, i) => assert.equal(grade(q, f, i), false, `${id} del ${i}: ${f}`));
  }
  const k = Q('1.1684');
  assert.equal(JSON.stringify(k.rättSvar), '[1.3,0.5,98]');
  for (const [i, r] of [[0, '1,3'], [0, '1,30 kr'], [1, '0,5'], [1, '0,50 kr'], [2, '98'], [2, '98 kr']]) assert.equal(grade(k, r, i), true, `1.1684 ${r}`);
  for (const [i, r] of [[0, '0,5'], [1, '1,3'], [2, '78']]) assert.equal(grade(k, r, i), false, `1.1684 ${r}`);
});

test('enskilda talsvar', () => {
  for (const [id, ratt, fel] of [['1.1672', ['21'], '20'], ['1.1673', ['47'], '74'], ['1.1682', ['-40', '−40', '-40 °C'], '40'],
    ['1.1683', ['26'], '25'], ['1.1685', ['2,25', '2,25 liter'], '3'], ['1.1686', ['72', '72 min'], '60']]) {
    for (const r of ratt) assert.equal(grade(Q(id), r), true, `${id} ${r}`);
    assert.equal(grade(Q(id), fel), false, `${id} ${fel}`);
  }
});

test('flerval: rätt alternativ är rättSvar och står inte först', () => {
  const fl = nya.filter((q) => q.svarstyp === 'alternativ').map((q) => q.id);
  assert.equal(JSON.stringify(fl), JSON.stringify(['1.1657', '1.1662', '1.1666', '1.1675']));
  for (const id of fl) {
    const q = Q(id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.equal(q.alternativ[0].ratt, false, id);
  }
});
