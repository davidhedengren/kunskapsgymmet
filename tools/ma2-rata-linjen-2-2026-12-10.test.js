'use strict';
// Ma2 rata_linjens_ekvation, andra omgången (1.1401–1.1432), påfyllnad 2026-12-10 (omgång 26).
// Talsvar med och utan enhet, bråk, ekvationssvar y = kx + m, koordinater och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 räta linjen 2 2026-12-10');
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
  assert.equal(nya[0].id, '1.1401'); assert.equal(nya[31].id, '1.1432');
});

test('talsvar med och utan enhet, decimaler och bråk', () => {
  const ratt = [['1.1401', '-5'], ['1.1404', '-7'], ['1.1407', '22'], ['1.1407', '22 %'], ['1.1408', '-0,6'], ['1.1408', '-3/5'],
    ['1.1410', '0,4'], ['1.1410', '2/5'], ['1.1411', '-14'], ['1.1412', '77'], ['1.1416', '3000'], ['1.1416', '3000 m'],
    ['1.1417', '-2,5'], ['1.1420', '-9'], ['1.1421', '1900'], ['1.1421', '1900 kr'], ['1.1423', '-6'], ['1.1425', '80'],
    ['1.1426', '7,5'], ['1.1426', '15/2'], ['1.1427', '14']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1401', '5'], ['1.1404', '-6'], ['1.1407', '1,5'], ['1.1408', '0,6'], ['1.1410', '2'], ['1.1411', '7'],
    ['1.1412', '57'], ['1.1416', '1800'], ['1.1417', '2,5'], ['1.1420', '9'], ['1.1421', '1600'], ['1.1423', '-4'], ['1.1425', '53'],
    ['1.1426', '6'], ['1.1427', '-1']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ekvationssvar på formen y = kx + m', () => {
  const ratt = [['1.1405', 'y=3,5x'], ['1.1406', 'y=-6'], ['1.1409', 'y=-4x+5'], ['1.1413', 'y = 0,5x + 1'], ['1.1414', 'y=3x-2'],
    ['1.1422', 'y=-0,5x+2'], ['1.1424', 'y=x+2'], ['1.1428', 'y=-0,2x+6'], ['1.1431', 'y=-4x+8']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1405', 'y=2x+7'], ['1.1406', 'y=6'], ['1.1409', 'y=4x+5'], ['1.1413', 'y=2x+1'], ['1.1414', 'y=-3x-2'],
    ['1.1422', 'y=-2x+4'], ['1.1424', 'y=-x+6'], ['1.1428', 'y=-5x+6'], ['1.1431', 'y=4x+8']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('koordinater och ordnade svar', () => {
  for (const [id, r] of [['1.1415', [5, -2]], ['1.1418', [1.25, 2.75]], ['1.1429', [10, 5]], ['1.1430', [-2, 3]], ['1.1432', [-1, -0.25]]]) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v).replace('.', ','), i), true, id + ' ' + v));
  }
  assert.equal(grade(Q('1.1415'), '-2', 0), false); assert.equal(grade(Q('1.1430'), '3', 0), false);
});

test('flervalen har ett rätt alternativ med kommentarer på de fel', () => {
  for (const id of ['1.1402', '1.1403', '1.1419']) {
    const q = Q(id);
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, id);
    for (const a of q.alternativ.filter((x) => !x.ratt)) assert.ok(a.kommentar.length > 20, id);
  }
});
