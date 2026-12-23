'use strict';
// Ma3c derivata av potensfunktioner (2.1890–2.1921), andra påfyllnaden 2026-12-11 (omgång 51).
// Talsvar och svar i flera delar rättas med appens rättning; flerval kontrolleras.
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
vm.runInNewContext(fs.readFileSync('uppgiftermato1.js', 'utf8'), b);
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 derivata potens 2 2026-12-11');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};
/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i några punkter. */
c.algebraisktLika = (u, v) => {
  const js = (s) => String(c.normalizeMathInput(s)).replace(/\s/g, '').replace(/[·⋅×]/g, '*').replace(/,/g, '.').replace(/(\d)(x|\()/g, '$1*$2').replace(/\^/g, '**');
  try {
    const f = (s) => Function('x', 'return ' + js(s));
    return [0.7, 2.3, -1.9].every((x) => Math.abs(f(u)(x) - f(v)(x)) < 1e-9);
  } catch { return false; }
};

test('32 nya kort finns', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '2.1890'); assert.equal(nya[31].id, '2.1921');
});

test('talsvar rättas, även bråk, enhet och decimalkomma', () => {
  const ratt = [['2.1890', '-2/3'], ['2.1890', '-0,667'], ['2.1891', '1,5'], ['2.1894', '2,25'], ['2.1894', '2,25 cm/vecka'],
    ['2.1895', '-1/9'], ['2.1896', '-4'], ['2.1897', '-0,016'], ['2.1899', '-1,5'], ['2.1900', '-6'], ['2.1901', '4,5'],
    ['2.1903', '-5'], ['2.1904', '10'], ['2.1905', '100'], ['2.1906', '25'], ['2.1907', '-6,4'], ['2.1909', '0'],
    ['2.1911', '3,6'], ['2.1911', '3,6 m/s'], ['2.1912', '2/3'], ['2.1913', '20'], ['2.1914', '-8'], ['2.1915', '40'],
    ['2.1915', '40 m'], ['2.1917', '7'], ['2.1918', '14'], ['2.1920', '5,42'], ['2.1920', '5,42 cm'], ['2.1921', '8']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1890', '2/3'], ['2.1891', '3'], ['2.1894', '18'], ['2.1895', '1/9'], ['2.1896', '-5'], ['2.1897', '-4'],
    ['2.1899', '1,5'], ['2.1900', '6'], ['2.1901', '3'], ['2.1903', '1'], ['2.1904', '5'], ['2.1905', '10'],
    ['2.1906', '5'], ['2.1907', '6,4'], ['2.1909', '2'], ['2.1911', '-3,6'], ['2.1912', '3'], ['2.1913', '2'],
    ['2.1914', '8'], ['2.1915', '10'], ['2.1917', '1,75'], ['2.1918', '7'], ['2.1920', '10,8'], ['2.1921', '0,125']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('svar i flera delar och flerval', () => {
  for (const [id, r, fel] of [['2.1916', ['-0,5', '4'], ['0,5', '-4']], ['2.1919', ['1', '16'], ['16', '1']]]) {
    r.forEach((v, i) => assert.equal(grade(Q(id), v, i), true, id + ' ' + v));
    fel.forEach((v, i) => assert.equal(grade(Q(id), v, i), false, id + ' fel ' + v));
  }
  assert.equal(Q('2.1910').svarsstruktur, 'mängd');
  for (const id of ['2.1892', '2.1893', '2.1898', '2.1902', '2.1908']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ');
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar);
    assert.equal(q.alternativ[0].ratt, false);
  }
});
