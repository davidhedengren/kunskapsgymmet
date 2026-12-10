'use strict';
// Ma2 tabeller och diagram (4.2166–4.2197), påfyllnad 2026-12-10 (omgång 36).
// Talsvar, procent med och utan %-tecken, avrundade svar, talpar och flerval rättas med appens rättning.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 tabeller diagram 2026-12-10');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 nya kort finns', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '4.2166'); assert.equal(nya[31].id, '4.2197');
});

test('talsvar godtas med och utan enhet, felaktiga svar underkänns', () => {
  for (const [id, ratt, fel] of [['4.2166', ['7'], '10'], ['4.2167', ['31', '31 cm'], '30'], ['4.2168', ['19', '19 min'], '21'],
    ['4.2169', ['48'], '6'], ['4.2170', ['15'], '12'], ['4.2172', ['65', '65 %', '65%'], '156'], ['4.2173', ['8'], '16'],
    ['4.2174', ['10'], '20'], ['4.2175', ['17,5', '17,5 %', '17.5'], '63'], ['4.2176', ['39'], '27'], ['4.2177', ['403'], '62'],
    ['4.2178', ['32', '32 %'], '160'], ['4.2180', ['14'], '31'], ['4.2182', ['246', '246 km'], '117'], ['4.2183', ['150'], '19'],
    ['4.2184', ['1,85', '1,9'], '1,5'], ['4.2187', ['28', '28 %'], '23'], ['4.2188', ['36', '36 %'], '35'], ['4.2189', ['156'], '142'],
    ['4.2191', ['1,75'], '1,5'], ['4.2192', ['30,5'], '25'], ['4.2194', ['460'], '480'], ['4.2195', ['216', '216°'], '180'],
    ['4.2196', ['70', '70 %'], '30']]) {
    for (const r of ratt) assert.equal(grade(Q(id), r), true, `${id} ${r}`);
    assert.equal(grade(Q(id), fel), false, `${id} ${fel}`);
  }
});

test('avrundade procentsvar godtas med olika precision', () => {
  for (const [id, ratt, fel] of [['4.2181', ['42,4', '42,35', '42', '42,4 %'], '57,6'], ['4.2193', ['51,7', '51,72', '52', '51,7 %'], '48,3']]) {
    for (const r of ratt) assert.equal(grade(Q(id), r), true, `${id} ${r}`);
    assert.equal(grade(Q(id), fel), false, `${id} ${fel}`);
  }
});

test('ordnade svar rättas del för del', () => {
  assert.equal(JSON.stringify(Q('4.2179').rättSvar), '[9,15]');
  assert.equal(grade(Q('4.2179'), '9', 0), true); assert.equal(grade(Q('4.2179'), '15', 1), true);
  assert.equal(grade(Q('4.2179'), '15 %', 1), true); assert.equal(grade(Q('4.2179'), '9', 1), false);
  assert.equal(JSON.stringify(Q('4.2197').rättSvar), '[11340,40]');
  assert.equal(grade(Q('4.2197'), '11340', 0), true); assert.equal(grade(Q('4.2197'), '11 340 kr', 0), true);
  assert.equal(grade(Q('4.2197'), '40 %', 1), true); assert.equal(grade(Q('4.2197'), '14175', 0), false);
  assert.equal(grade(Q('4.2197'), '25', 1), false);
});

test('flerval: rätt alternativ är rättSvar och står inte först', () => {
  for (const id of ['4.2171', '4.2185', '4.2186', '4.2190']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.equal(q.alternativ[0].ratt, false, id);
  }
});
