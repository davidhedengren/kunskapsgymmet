'use strict';
// Ma2 faktorisering (1.1465–1.1496), påfyllnad 2026-12-10 (omgång 28).
// Faktoriseringar (formatet kontrolleras; rättningen kräver nerdamer), uttryck, talsvar, lösningsmängder och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 faktorisering 2 2026-12-10');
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
  assert.equal(nya[0].id, '1.1465'); assert.equal(nya[31].id, '1.1496');
});

/* Faktoriserade svar kräver nerdamer (bara i webbläsaren), så här kontrolleras format och att facit är en produkt. */
test('faktoriseringar har formatet faktoriserat', () => {
  for (const id of ['1.1465', '1.1466', '1.1467', '1.1468', '1.1469', '1.1470', '1.1477', '1.1478', '1.1479', '1.1483', '1.1484',
    '1.1487', '1.1488', '1.1494']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'uttryck', id);
    // Största gemensamma faktor har formatet största_faktor sedan felrapporten 2026-12-11.
    assert.equal(q.svarFormat, ['1.1467', '1.1479'].includes(id) ? 'största_faktor' : 'faktoriserat', id);
    assert.match(q.rättSvar, /^\d*[a-z]*\(.*\)(\^2|\(.*\))*$/, id);
  }
});

test('saknad faktor och rektangelns sida rättas som uttryck', () => {
  assert.equal(grade(Q('1.1475'), 'x+5'), true);
  assert.equal(grade(Q('1.1475'), '5+x'), true);
  assert.equal(grade(Q('1.1475'), 'x-5'), false);
  assert.equal(grade(Q('1.1491'), 'x+7'), true);
  assert.equal(grade(Q('1.1491'), 'x+2'), false);
});

test('talsvar och lösningsmängder', () => {
  const ratt = [['1.1476', '5000'], ['1.1480', '-7'], ['1.1485', '4000'], ['1.1493', '-1']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1476', '2500'], ['1.1480', '7'], ['1.1485', '2'], ['1.1493', '1']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  const mangd = { '1.1471': [6, -1], '1.1472': [0, 11], '1.1473': [-8, 8], '1.1481': [-1.25, 1.25], '1.1482': [0, -5],
    '1.1489': [-7, 0, 7], '1.1490': [2, 3], '1.1492': [-3, -2, 3], '1.1495': [3, -10], '1.1496': [-12, 12] };
  for (const [id, r] of Object.entries(mangd)) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v).replace('.', ','), i), true, id + ' ' + v));
  }
  assert.equal(grade(Q('1.1481'), '5/4', 1), true);
  assert.equal(grade(Q('1.1481'), '-5', 0), false);
});

test('flerval', () => {
  for (const id of ['1.1474', '1.1486']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    for (const a of q.alternativ.filter((x) => !x.ratt)) assert.ok(a.kommentar.length > 15, id);
  }
});
