'use strict';
// Ma2 linjär regression (4.2230–4.2261), påfyllnad 2026-12-10 (omgång 40).
// Talsvar med och utan enhet, avrundade regressionssvar, ordnade svar, ekvationssvar y = kx + m och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 linjär regression 2026-12-10');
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

test('32 nya kort finns och bilderna finns i appen', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '4.2230'); assert.equal(nya[31].id, '4.2261');
  for (const q of nya) for (const m of q.s.matchAll(/<img[^>]*src="([^"]+)"/g)) assert.ok(fs.existsSync(m[1]), `${q.id}: ${m[1]}`);
});

test('talsvar godtas med och utan enhet, felaktiga svar underkänns', () => {
  for (const [id, ratt, fel] of [['4.2230', ['109', '109 drycker'], '130'], ['4.2231', ['0,35', '0,35 kg', '0.35'], '0,9'],
    ['4.2236', ['50', '50 poäng'], '44'], ['4.2238', ['1470', '1 470', '1470 följare'], '420'],
    ['4.2241', ['7,5', '7,5 procentenheter'], '90'], ['4.2245', ['8', '8 dagar'], '60'], ['4.2246', ['5', '5 dagar'], '14'],
    ['4.2250', ['43', '43 cyklar'], '28'], ['4.2253', ['8,75', '8,75 veckor'], '3'], ['4.2255', ['18', '18 h'], '27'],
    ['4.2256', ['2030'], '2020'], ['4.2260', ['232', '232 bullar'], '170']]) {
    for (const r of ratt) assert.equal(grade(Q(id), r), true, `${id} ${r}`);
    assert.equal(grade(Q(id), fel), false, `${id} ${fel}`);
  }
});

test('regressionssvar godtas med GeoGebras precision och avrundade', () => {
  for (const [id, ratt, fel] of [['4.2243', ['121,5', '121,5 gånger per minut', '122'], '92'], ['4.2244', ['0,9426', '0,943', '0,94'], '0,8884'],
    ['4.2252', ['9,6', '9,58', '9,6 år'], '2,9'], ['4.2257', ['4,4', '4,45', '4,4 år'], '2'], ['4.2258', ['15,8', '15,82'], '49,4'],
    ['4.2261', ['-15,2', '-15,25', '−15,2 °C'], '15,2']]) {
    for (const r of ratt) assert.equal(grade(Q(id), r), true, `${id} ${r}`);
    assert.equal(grade(Q(id), fel), false, `${id} ${fel}`);
  }
});

test('ordnade svar rättas del för del', () => {
  assert.equal(JSON.stringify(Q('4.2242').rättSvar), '[0.94,1.25]');
  assert.equal(grade(Q('4.2242'), '0,94', 0), true); assert.equal(grade(Q('4.2242'), '1,2533', 1), true); assert.equal(grade(Q('4.2242'), '1,25', 0), false);
  assert.equal(JSON.stringify(Q('4.2248').rättSvar), '[3,7]');
  assert.equal(grade(Q('4.2248'), '3', 0), true); assert.equal(grade(Q('4.2248'), '7', 1), true); assert.equal(grade(Q('4.2248'), '7', 0), false);
  assert.equal(JSON.stringify(Q('4.2254').rättSvar), '[0.66,0.97]');
  assert.equal(grade(Q('4.2254'), '0,66', 0), true); assert.equal(grade(Q('4.2254'), '0,9747', 1), true); assert.equal(grade(Q('4.2254'), '0,3', 1), false);
});

test('ekvationssvar y = kx + m', () => {
  for (const [id, r] of [['4.2251', 'y=2.5x+20'], ['4.2251', 'y=2,5x+20'], ['4.2251', 'y = 2,5x + 20'], ['4.2259', 'y=0,8x+40'], ['4.2259', 'y=0.8x+40']]) {
    assert.equal(grade(Q(id), r), true, `${id} ${r}`);
  }
  for (const [id, r] of [['4.2251', 'y=20x+2,5'], ['4.2251', 'y=2,5x+45'], ['4.2259', 'y=5,6x+40'], ['4.2259', 'y=0,8x+5,6']]) {
    assert.equal(grade(Q(id), r), false, `${id} ${r}`);
  }
});

test('flerval: rätt alternativ är rättSvar och står inte först', () => {
  const fl = nya.filter((q) => q.svarstyp === 'alternativ').map((q) => q.id);
  assert.equal(JSON.stringify(fl), JSON.stringify(['4.2232', '4.2233', '4.2234', '4.2235', '4.2237', '4.2239', '4.2240', '4.2247', '4.2249']));
  for (const id of fl) {
    const q = Q(id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.equal(q.alternativ[0].ratt, false, id);
  }
});
