'use strict';
// Ma2 normalfördelning med digitala verktyg (4.2198–4.2229), påfyllnad 2026-12-10 (omgång 39).
// Procentsvar, gränser, ordnade svar och flerval rättas med appens rättning.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 normalfordelning 2026-12-10');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 nya kort finns', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '4.2198'); assert.equal(nya[31].id, '4.2229');
});

test('procent och tal godtas med rimlig avrundning, fel svar underkänns', () => {
  for (const [id, ratt, fel] of [['4.2200', ['50', '50 %'], '0,5 %'], ['4.2201', ['12', '12 %'], '88'], ['4.2202', ['81,5', '81,5 %'], '95'],
    ['4.2203', ['6,68', '6,7', '6,7 %', '6,68 %'], '93,3'], ['4.2204', ['90,44', '90,4 %'], '9,56'], ['4.2205', ['79,77', '79,8 %'], '20,2'],
    ['4.2206', ['35,79', '35,8', '35,8 cm'], '44,2'], ['4.2207', ['320', '320 g'], '311'], ['4.2208', ['84'], '16'],
    ['4.2210', ['38', '38,2'], '762'], ['4.2211', ['4,55', '4,6 %'], '95,5'], ['4.2212', ['45,42', '45,4 s'], '58,6'],
    ['4.2215', ['1540', '1 540'], '460'], ['4.2216', ['5,21', '5,2 %'], '94,8'], ['4.2217', ['90,88', '90,9 %'], '9,1'],
    ['4.2218', ['3,54', '3,5 år'], '8,46'], ['4.2219', ['40', '40 %'], '140'], ['4.2220', ['189,4', '189,4 ml'], '170,6'],
    ['4.2221', ['3,04', '3,04 min'], '1,64'], ['4.2223', ['102', '101,8'], '10'], ['4.2227', ['190'], '19']]) {
    for (const r of ratt) assert.equal(grade(Q(id), r), true, `${id} ${r}`);
    assert.equal(grade(Q(id), fel), false, `${id} ${fel}`);
  }
});

test('ordnade svar godtas del för del', () => {
  for (const [id, svar, fel] of [['4.2213', [['156,84', '156,8 cm'], ['183,16', '183,2 cm']], ['183,2', '156,8']],
    ['4.2224', [['44,96', '45,0'], ['54,29', '54,3']], ['54,3', '45']],
    ['4.2225', [['109,8', '109,8 min'], ['7,67', '7,7 min']], ['120', '15']],
    ['4.2226', [['254,65', '254,7 g'], ['257,35', '257,3 g']], ['252', '262']],
    ['4.2228', [['52,36', '52,4'], ['21,57', '21,6'], ['18,2', '18,2 %']], ['30', '50', '81,8']],
    ['4.2229', [['1006,16', '1006,2 ml'], ['1012,32', '1012,3 ml']], ['1003', '1006']]]) {
    const q = Q(id);
    assert.equal(q.svarsstruktur, 'ordnad', id);
    svar.forEach((rs, i) => { for (const r of rs) assert.equal(grade(q, r, i), true, `${id} del ${i}: ${r}`); });
    fel.forEach((f, i) => assert.equal(grade(q, f, i), false, `${id} del ${i}: ${f}`));
  }
});

test('flerval: rätt alternativ är rättSvar och står inte först', () => {
  const fl = nya.filter((q) => q.svarstyp === 'alternativ').map((q) => q.id);
  assert.equal(JSON.stringify(fl), JSON.stringify(['4.2198', '4.2199', '4.2209', '4.2214', '4.2222']));
  for (const id of fl) {
    const q = Q(id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.equal(q.alternativ[0].ratt, false, id);
  }
});

test('GeoGebra-bilderna finns i Kunskapsgymmet', () => {
  for (const q of nya) for (const [, src] of q.s.matchAll(/<img src="([^"]+)"/g)) assert.ok(fs.existsSync(src), `${q.id}: ${src}`);
});
