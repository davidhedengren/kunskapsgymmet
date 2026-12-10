'use strict';
// Ma2 geometriska_begrepp_definitioner (3.2178–3.2209), påfyllnad 2026-12-10 (omgång 24).
// Vinkelsvar med och utan gradtecken, antal utan enhet och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 geometriska begrepp 2026-12-10');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 nya kort finns', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '3.2178'); assert.equal(nya[31].id, '3.2209');
});

test('vinkelsvar med och utan gradtecken, antal utan enhet', () => {
  const ratt = [['3.2178', '142'], ['3.2178', '142°'], ['3.2179', '64'], ['3.2181', '63'], ['3.2182', '131°'], ['3.2183', '53'],
    ['3.2186', '56'], ['3.2187', '74°'], ['3.2189', '59'], ['3.2190', '109'], ['3.2191', '28'], ['3.2192', '45'], ['3.2193', '135°'],
    ['3.2194', '1440'], ['3.2195', '117'], ['3.2196', '70'], ['3.2197', '30'], ['3.2198', '78°'], ['3.2200', '15'], ['3.2201', '67'],
    ['3.2202', '35'], ['3.2203', '144'], ['3.2204', '50°'], ['3.2205', '86'], ['3.2206', '113'], ['3.2207', '20'], ['3.2208', '36'],
    ['3.2209', '80°']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['3.2178', '38'], ['3.2179', '116'], ['3.2181', '153'], ['3.2182', '41'], ['3.2183', '127'], ['3.2186', '34'],
    ['3.2187', '106'], ['3.2189', '118'], ['3.2190', '71'], ['3.2191', '72'], ['3.2192', '90'], ['3.2193', '1080'], ['3.2194', '1800'],
    ['3.2195', '63'], ['3.2196', '110'], ['3.2197', '60'], ['3.2198', '14'], ['3.2200', '24'], ['3.2201', '113'], ['3.2202', '145'],
    ['3.2203', '24'], ['3.2204', '100'], ['3.2205', '18'], ['3.2206', '67'], ['3.2207', '18'], ['3.2208', '72'], ['3.2209', '65']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('flervalen har ett rätt alternativ med kommentarer på de fel', () => {
  for (const id of ['3.2180', '3.2184', '3.2185', '3.2188', '3.2199']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, id);
    for (const a of q.alternativ.filter((x) => !x.ratt)) assert.ok(a.kommentar.length > 20, id);
  }
});
