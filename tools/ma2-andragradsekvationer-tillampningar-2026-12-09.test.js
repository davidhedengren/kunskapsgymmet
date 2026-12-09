'use strict';
// Ma2 andragradsekvationer – tillämpningar (2.1742–2.1773), påfyllnad 2026-12-09 (omgång 15).
// Talsvar med och utan enhet, svar med räknare, två lösningar, ordnade svar (bredd och längd m.m.) och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 andragradsekvationer tillampningar 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('talsvar med och utan enhet', () => {
  const ratt = [['2.1742', '25'], ['2.1742', '25 m'], ['2.1744', '11'], ['2.1744', '11 m'], ['2.1746', '18 cm'], ['2.1750', '22'],
    ['2.1752', '3,5'], ['2.1752', '3,5 dm'], ['2.1753', '13'], ['2.1758', '15'], ['2.1760', '14'], ['2.1764', '60'], ['2.1764', '60 km/h'],
    ['2.1771', '3'], ['2.1771', '3,0 m'], ['2.1748', '7,07'], ['2.1748', '7,1 cm'], ['2.1759', '2,5'], ['2.1759', '2,5 m'],
    ['2.1763', '4,57'], ['2.1773', '1,618'], ['2.1773', '1,62']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1742', '-25'], ['2.1744', '121'], ['2.1746', '6'], ['2.1750', '11'], ['2.1752', '6,1'], ['2.1753', '-11'],
    ['2.1758', '-12'], ['2.1760', '-15'], ['2.1764', '80'], ['2.1771', '4'], ['2.1748', '5'], ['2.1759', '47,5'], ['2.1763', '-6,57'],
    ['2.1773', '-0,618']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('två lösningar och ordnade svar', () => {
  const tva = { '2.1745': [0, 5], '2.1747': [-5, 5], '2.1751': [3, -7], '2.1754': [3, -4], '2.1766': [50, 70], '2.1772': [-8, 8] };
  for (const [id, [a, b2]] of Object.entries(tva)) {
    assert.equal(grade(Q(id), String(a), 0), true, id + ' första');
    assert.equal(grade(Q(id), String(b2), 1), true, id + ' andra');
  }
  const ord = { '2.1755': [8, 13, 'm'], '2.1756': [11, 13], '2.1757': [10, 24, 'cm'], '2.1761': [24, 14, 'cm'], '2.1765': [7, 24, 'cm'],
    '2.1767': [13, 8, 'cm'], '2.1768': [5, 9], '2.1769': [10, 40, 'm'], '2.1770': [10, 15, 'h'] };
  for (const [id, [a, b2, e]] of Object.entries(ord)) {
    assert.equal(grade(Q(id), String(a), 0), true, id + ' a');
    assert.equal(grade(Q(id), String(b2), 1), true, id + ' b');
    if (e) assert.equal(grade(Q(id), `${a} ${e}`, 0), true, id + ' med enhet');
    assert.equal(grade(Q(id), String(b2), 0), false, id + ' byter plats');
  }
  assert.equal(grade(Q('2.1766'), '50 kr', 0), true);
  assert.equal(grade(Q('2.1769'), '20', 1), false, 'hagen: fel rot');
});

test('flerval', () => {
  for (const id of ['2.1743', '2.1749', '2.1762']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), id);
  }
});

test('32 nya kort', () => assert.equal(nya.length, 32));
