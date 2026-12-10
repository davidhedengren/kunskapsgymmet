'use strict';
// Ma2 regressionsanalys med olika modeller (2.1934–2.1965), påfyllnad 2026-12-10 (omgång 37).
// Talsvar med och utan enhet, avrundade regressionssvar, ordnade svar och flerval rättas med appens rättning.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 regression modeller 2026-12-10');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 nya kort finns och bilderna finns i appen', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '2.1934'); assert.equal(nya[31].id, '2.1965');
  for (const q of nya) for (const m of q.s.matchAll(/<img[^>]*src="([^"]+)"/g)) assert.ok(fs.existsSync(m[1]), `${q.id}: ${m[1]}`);
});

test('talsvar godtas med och utan enhet, felaktiga svar underkänns', () => {
  for (const [id, ratt, fel] of [['2.1936', ['43', '43 kr'], '28'], ['2.1937', ['4', '4 %', '4%'], '1,04'], ['2.1938', ['0,6', '0,6 cm'], '22'],
    ['2.1942', ['162'], '180'], ['2.1945', ['2', '2 cm'], '17'], ['2.1951', ['10', '10 %'], '1,1'], ['2.1952', ['38'], '171'],
    ['2.1953', ['178096', '178 096 kr', '178095,68'], '240800']]) {
    for (const r of ratt) assert.equal(grade(Q(id), r), true, `${id} ${r}`);
    assert.equal(grade(Q(id), fel), false, `${id} ${fel}`);
  }
});

test('regressionssvar godtas med GeoGebras precision och avrundade', () => {
  for (const [id, ratt, fel] of [['2.1946', ['6,5429', '6,54', '6,5'], '18,2'], ['2.1947', ['19,21', '19,2', '19,2 %', '19'], '80,8'],
    ['2.1948', ['1,9876', '1,99', '2'], '3,09'], ['2.1949', ['104,53', '104,5', '105'], '95'], ['2.1956', ['8,68', '8,7', '8,683'], '7'],
    ['2.1957', ['112,48', '112,5'], '57'], ['2.1959', ['23,49', '23,5', '23,50 kr'], '25'], ['2.1960', ['4,96', '4,959'], '6'],
    ['2.1961', ['58,3', '58,34', '58'], '27'], ['2.1963', ['8,89', '8,9'], '12']]) {
    for (const r of ratt) assert.equal(grade(Q(id), r), true, `${id} ${r}`);
    assert.equal(grade(Q(id), fel), false, `${id} ${fel}`);
  }
});

test('ordnade svar rättas del för del', () => {
  assert.equal(JSON.stringify(Q('2.1958').rättSvar), '[5,3]');
  assert.equal(grade(Q('2.1958'), '5', 0), true); assert.equal(grade(Q('2.1958'), '3', 1), true); assert.equal(grade(Q('2.1958'), '3', 0), false);
  assert.equal(JSON.stringify(Q('2.1962').rättSvar), '[32,1.5]');
  assert.equal(grade(Q('2.1962'), '32', 0), true); assert.equal(grade(Q('2.1962'), '1,5', 1), true); assert.equal(grade(Q('2.1962'), '3,375', 1), false);
  assert.equal(JSON.stringify(Q('2.1964').rättSvar), '[1.5,29.4]');
  assert.equal(grade(Q('2.1964'), '1,4994', 0), true); assert.equal(grade(Q('2.1964'), '1,5', 0), true);
  assert.equal(grade(Q('2.1964'), '29,4 år', 1), true); assert.equal(grade(Q('2.1964'), '29,4', 1), true); assert.equal(grade(Q('2.1964'), '11,86', 1), false);
  assert.equal(JSON.stringify(Q('2.1965').rättSvar), '[3.01,5.67]');
  assert.equal(grade(Q('2.1965'), '3,01 m', 0), true); assert.equal(grade(Q('2.1965'), '5,67', 1), true);
  assert.equal(grade(Q('2.1965'), '3', 0), true); assert.equal(grade(Q('2.1965'), '2,2', 0), false); assert.equal(grade(Q('2.1965'), '-1,27', 1), false);
});

test('flerval: rätt alternativ är rättSvar och står inte först', () => {
  const fl = nya.filter((q) => q.svarstyp === 'alternativ').map((q) => q.id);
  assert.equal(JSON.stringify(fl), JSON.stringify(['2.1934', '2.1935', '2.1939', '2.1940', '2.1941', '2.1943', '2.1944', '2.1950', '2.1954', '2.1955']));
  for (const id of fl) {
    const q = Q(id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.equal(q.alternativ[0].ratt, false, id);
  }
});
