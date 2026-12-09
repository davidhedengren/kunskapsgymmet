'use strict';
// Ma2c rotekvationer (2.1838–2.1869), påfyllnad 2026-12-09 (omgång 20).
// Talsvar med och utan enhet, negativa svar och decimalsvar, alla lösningar (mängd) och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 rotekvationer 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('talsvar: rätt godtas, falska rötter och vanliga fel underkänns', () => {
  const ratt = [['2.1838', '34'], ['2.1838', 'x=34'], ['2.1839', '27'], ['2.1840', '31'], ['2.1841', '2,25'], ['2.1842', '21'],
    ['2.1844', '-8'], ['2.1845', '45'], ['2.1845', '45 m'], ['2.1847', '12'], ['2.1848', '49'], ['2.1850', '18'], ['2.1851', '22'],
    ['2.1853', '35'], ['2.1854', '48'], ['2.1855', '54 m'], ['2.1856', '15'], ['2.1857', '3,25'], ['2.1858', '50'],
    ['2.1858', '50 cm²'], ['2.1859', '32'], ['2.1860', '7'], ['2.1861', '14'], ['2.1862', '0'], ['2.1863', '100 m'],
    ['2.1864', '19'], ['2.1868', '36']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1838', '4'], ['2.1839', '3'], ['2.1840', '11'], ['2.1841', '1,22'], ['2.1842', '3'], ['2.1844', '8'],
    ['2.1844', '-2'], ['2.1845', '15'], ['2.1847', '-2'], ['2.1848', '7'], ['2.1850', '0'], ['2.1851', '2'], ['2.1853', '5'],
    ['2.1854', '12'], ['2.1855', '0,6'], ['2.1856', '45'], ['2.1857', '3,5'], ['2.1858', '5'], ['2.1859', '2'],
    ['2.1860', '-3'], ['2.1861', '1'], ['2.1862', '1'], ['2.1863', '50'], ['2.1864', '11'], ['2.1868', '6']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('alla lösningar', () => {
  const mangd = { '2.1852': [-3, 3], '2.1865': [-1, 3], '2.1866': [0, 12], '2.1867': [4, 9], '2.1869': [1, 1.5] };
  for (const [id, r] of Object.entries(mangd)) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v).replace('.', ','), i), true, id + ' ' + v));
  }
  assert.equal(grade(Q('2.1867'), '2', 0), false, '2.1867 t i stället för x');
  assert.equal(grade(Q('2.1869'), '2,5', 1), false);
});

test('flerval', () => {
  for (const id of ['2.1843', '2.1846', '2.1849']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), id);
  }
});

test('32 nya kort', () => assert.equal(nya.length, 32));
