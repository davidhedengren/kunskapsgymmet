'use strict';
// Ma3c derivata av polynom (2.1858–2.1889), andra påfyllnaden 2026-12-11 (omgång 50).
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 derivata polynom 2 2026-12-11');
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
  assert.equal(nya[0].id, '2.1858'); assert.equal(nya[31].id, '2.1889');
});

test('talsvar rättas, även med enhet och decimalkomma', () => {
  const ratt = [['2.1858', '-0,25'], ['2.1858', '-1/4'], ['2.1861', '14'], ['2.1862', '10'], ['2.1864', '7'], ['2.1865', '25'],
    ['2.1865', '25 kr'], ['2.1866', '20'], ['2.1866', '20 m/s'], ['2.1867', '-2,5'], ['2.1868', '2,5'], ['2.1874', '-4,5'],
    ['2.1875', '1,4'], ['2.1875', '1,4 s'], ['2.1882', '27'], ['2.1883', '300'], ['2.1884', '18'], ['2.1887', '6']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1858', '0,25'], ['2.1861', '-10'], ['2.1862', '4'], ['2.1864', '3'], ['2.1865', '15'], ['2.1866', '28'],
    ['2.1867', '2,5'], ['2.1868', '3,5'], ['2.1874', '-9'], ['2.1875', '2,8'], ['2.1882', '9'], ['2.1883', '600'],
    ['2.1884', '3'], ['2.1887', '36']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('svar i flera delar och flerval', () => {
  for (const [id, r, fel] of [['2.1878', ['2', '-6'], ['-6', '2']], ['2.1879', ['3', '-2'], ['-2', '3']],
    ['2.1880', ['-4', '2'], ['2', '-4']], ['2.1885', ['-6', '9', '2'], ['6', '-9', '-2']], ['2.1889', ['0', '4'], ['4', '0']]]) {
    r.forEach((v, i) => assert.equal(grade(Q(id), v, i), true, id + ' ' + v));
    fel.forEach((v, i) => assert.equal(grade(Q(id), v, i), false, id + ' fel ' + v));
  }
  for (const id of ['2.1859', '2.1869', '2.1870', '2.1871', '2.1873', '2.1876', '2.1877', '2.1881', '2.1886', '2.1888']) {
    assert.equal(Q(id).svarsstruktur, 'mängd', id);
  }
  for (const id of ['2.1860', '2.1863', '2.1872']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ');
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar);
    assert.equal(q.alternativ[0].ratt, false);
  }
});
