'use strict';
// Ma2 lösningsformeln (2.1870–2.1901), påfyllnad 2026-12-09 (omgång 21).
// Alla lösningar (mängd) med heltal, bråk, decimaler och exakta rötter, ordnade svar, talsvar med enhet och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 losningsformel 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};
/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt (sqrt och konstanten a). */
c.algebraisktLika = (u, v) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/√\(/g, 'sqrt(').replace(/√(\d+)/g, 'sqrt($1)')
    .replace(/(\d)(sqrt|a|\()/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/sqrt/g, 'Math.sqrt').replace(/\^/g, '**');
  try {
    const f = (s) => Function('a', 'return ' + js(s));
    return [0.7, 2.3, -1.9].every((a) => Math.abs(f(u)(a) - f(v)(a)) < 1e-9);
  } catch { return false; }
};

test('alla lösningar: heltal, bråk och decimaler', () => {
  const mangd = { '2.1870': [2, -5], '2.1871': [7, 2], '2.1872': [-3, -7], '2.1873': [6, -4], '2.1876': [5, -6], '2.1877': [7, 5],
    '2.1879': [5, -9], '2.1880': [4, -8], '2.1882': [3, -4], '2.1883': [5, -3], '2.1884': [1.5, -1], '2.1885': [1.5, 0.5],
    '2.1888': [7, -4], '2.1889': [9, 1], '2.1893': [-6, 6], '2.1895': [1.5, 2.5], '2.1896': [4, 1], '2.1898': [10, 3],
    '2.1900': [-7, -5, 5, 7], '2.1901': [-3, -2, 1, 2] };
  for (const [id, r] of Object.entries(mangd)) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v).replace('.', ','), i), true, id + ' ' + v));
  }
  assert.equal(grade(Q('2.1884'), '3/2', 0), true, '2.1884 bråk');
  assert.equal(grade(Q('2.1870'), '5', 1), false, '2.1870 fel tecken');
  assert.equal(grade(Q('2.1871'), '-7', 0), false, '2.1871 fel tecken');
  assert.equal(grade(Q('2.1890'), '-0,44', 0), true); assert.equal(grade(Q('2.1890'), '-4,56', 1), true);
  assert.equal(grade(Q('2.1890'), '-4,06', 1), false);
});

test('exakta rötter och lösning uttryckt i a', () => {
  const ratt = [['2.1886', '3+sqrt(2)', 0], ['2.1886', '3-sqrt(2)', 1], ['2.1887', '-1+sqrt(5)', 0], ['2.1887', '-1-sqrt(5)', 1],
    ['2.1892', '-1+2sqrt(2)', 0], ['2.1892', '-1-sqrt(8)', 1], ['2.1897', '(-1+sqrt(13))/2', 0], ['2.1897', '-0,5-sqrt(13)/2', 1],
    ['2.1899', 'a+3', 0], ['2.1899', 'a-3', 1]];
  for (const [id, v, i] of ratt) assert.equal(grade(Q(id), v, i), true, id + ' ' + v);
  const fel = [['2.1886', '3+sqrt(7)', 0], ['2.1887', '1+sqrt(5)', 0], ['2.1892', '-1+sqrt(2)', 0], ['2.1897', '(-1+sqrt(11))/2', 0],
    ['2.1899', 'a+9', 0]];
  for (const [id, v, i] of fel) assert.equal(grade(Q(id), v, i), false, id + ' ' + v);
  for (const id of ['2.1886', '2.1887', '2.1892', '2.1897']) assert.equal(Q(id).kgInstruktion, 'Svara exakt.', id);
});

test('ordnade svar och talsvar', () => {
  for (const [id, r] of Object.entries({ '2.1874': [-5, -6], '2.1894': [2, -24] })) {
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v), i), true, id + ' ' + v));
    assert.equal(grade(Q(id), String(-r[0]), 0), false, id + ' fel tecken');
  }
  assert.equal(grade(Q('2.1878'), '-7'), true); assert.equal(grade(Q('2.1878'), '7'), false);
  assert.equal(grade(Q('2.1891'), '5'), true); assert.equal(grade(Q('2.1891'), '5 m'), true); assert.equal(grade(Q('2.1891'), '-10'), false);
});

test('flerval', () => {
  for (const id of ['2.1875', '2.1881']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), id);
  }
});

test('32 nya kort', () => assert.equal(nya.length, 32));
