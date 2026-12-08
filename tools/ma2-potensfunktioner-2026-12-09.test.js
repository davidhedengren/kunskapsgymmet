'use strict';
// Ma2 potensfunktioner (2.1710–2.1741), påfyllnad 2026-12-09.
// Talsvar med och utan räknare, enheter (m, %, kg, g, liter), bråk och ordnade par (a, n).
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 potensfunktioner 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};


test('exakta talsvar', () => {
  const ratt = [['2.1710', '32'], ['2.1711', '20'], ['2.1712', '2,5'], ['2.1712', '5/2'], ['2.1713', '12'], ['2.1715', '3'],
    ['2.1716', '0,75'], ['2.1716', '3/4'], ['2.1717', '25'], ['2.1718', '16'], ['2.1721', '1'], ['2.1722', '0,125'], ['2.1722', '1/8'],
    ['2.1724', '49'], ['2.1728', '-2'], ['2.1737', '2,25'], ['2.1740', '384'], ['2.1733', '1,2 kg'], ['2.1733', '1,2'],
    ['2.1720', '44,1 m'], ['2.1739', '1350 g'], ['2.1739', '1350']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1710', '64'], ['2.1711', '4'], ['2.1712', '-40'], ['2.1713', '24'], ['2.1715', '-3'], ['2.1716', '6'],
    ['2.1717', '5'], ['2.1718', '32'], ['2.1721', '-128'], ['2.1722', '0,5'], ['2.1724', '7'], ['2.1728', '2'], ['2.1737', '1,5'],
    ['2.1740', '192'], ['2.1733', '120'], ['2.1739', '600']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('svar med räknare godtas avrundade', () => {
  const ratt = [['2.1725', '57,6'], ['2.1726', '1,78'], ['2.1726', '16/9'], ['2.1727', '3,684'], ['2.1727', '3,68'],
    ['2.1731', '72,8 %'], ['2.1731', '72,8'], ['2.1734', '14,62'], ['2.1734', '14,6'], ['2.1735', '57,7 %'], ['2.1736', '2,52']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1726', '1,33'], ['2.1727', '16,7'], ['2.1731', '20'], ['2.1734', '8,33'], ['2.1735', '50'], ['2.1736', '2']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade par', () => {
  const par = { '2.1723': [2, 3], '2.1729': [4, 3], '2.1732': [2.5, 2], '2.1738': [5, 0.5] };
  for (const [id, [a, n]] of Object.entries(par)) {
    assert.equal(grade(Q(id), String(a).replace('.', ','), 0), true, id + ' a');
    assert.equal(grade(Q(id), String(n).replace('.', ','), 1), true, id + ' n');
    assert.equal(grade(Q(id), String(n).replace('.', ','), 0), false, id + ' byter plats');
  }
  assert.equal(grade(Q('2.1741'), '10 kg', 0), true); assert.equal(grade(Q('2.1741'), '0,25 liter', 1), true);
  assert.equal(grade(Q('2.1741'), '0,25', 1), true); assert.equal(grade(Q('2.1741'), '40', 0), false);
});

test('flerval', () => {
  for (const id of ['2.1714', '2.1719', '2.1730']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
  }
});

test('32 nya kort', () => assert.equal(nya.length, 32));
