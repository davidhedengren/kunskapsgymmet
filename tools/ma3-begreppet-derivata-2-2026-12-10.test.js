'use strict';
// Ma3c begreppet derivata (2.1794–2.1825), andra påfyllnaden 2026-12-10 (omgång 48).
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 begreppet derivata 2 2026-12-10');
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
  assert.equal(nya[0].id, '2.1794'); assert.equal(nya[31].id, '2.1825');
});

test('talsvar rättas, även med enhet och decimalkomma', () => {
  const ratt = [['2.1794', '-0,5'], ['2.1794', '-1/2'], ['2.1795', '-4'], ['2.1798', '18'], ['2.1798', '18 m/s'], ['2.1800', '1,5'],
    ['2.1801', '0,4'], ['2.1801', '0,4 °C'], ['2.1802', '0,75'], ['2.1802', '3/4'], ['2.1805', '25'], ['2.1805', '25 m'],
    ['2.1806', '0,5'], ['2.1807', '-2/3'], ['2.1807', '-0,67'], ['2.1809', '37'], ['2.1809', '37 kr'], ['2.1810', '136'],
    ['2.1812', '9'], ['2.1814', '8300'], ['2.1814', '8 300'], ['2.1817', '1'], ['2.1818', '150'], ['2.1819', '-4/3'],
    ['2.1819', '-1,33'], ['2.1821', '4,5'], ['2.1822', '-1,25'], ['2.1823', '-1,6'], ['2.1824', '6,5'], ['2.1825', '3,5']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1794', '0,5'], ['2.1795', '2'], ['2.1798', '4'], ['2.1800', '3'], ['2.1801', '20'], ['2.1802', '-4'],
    ['2.1805', '2,5'], ['2.1806', '2'], ['2.1807', '2/3'], ['2.1809', '100'], ['2.1810', '144'], ['2.1812', '0'],
    ['2.1814', '9200'], ['2.1817', '3'], ['2.1818', '5400'], ['2.1819', '4/3'], ['2.1821', '3,5'], ['2.1822', '1,25'],
    ['2.1823', '1,6'], ['2.1824', '3'], ['2.1825', '7']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('svar i flera delar och flerval', () => {
  const q = Q('2.1808');
  assert.equal(JSON.stringify(q.rättSvar), JSON.stringify([5, 3]));
  [5, 3].forEach((v, i) => assert.equal(grade(q, String(v), i), true, 'del ' + i));
  [3, 5].forEach((v, i) => assert.equal(grade(q, String(v), i), false, 'fel del ' + i));
  for (const id of ['2.1796', '2.1797', '2.1799', '2.1803', '2.1804', '2.1811', '2.1813', '2.1815', '2.1816', '2.1820']) {
    const a = Q(id);
    assert.equal(a.svarstyp, 'alternativ', id);
    assert.equal(a.alternativ.find((x) => x.ratt).txt, a.rättSvar, id);
    assert.equal(a.alternativ[0].ratt, false, id);
  }
});
