'use strict';
// Ma2 andragradsfunktioner (2.1646–2.1677), påfyllnad 2026-12-09.
// Förenklade polynom, olikheten c > 16, talsvar, punkter och lösningsmängder.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 andragradsfunktioner 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};


test('förenklade polynom', () => {
  for (const v of ['-2x^2+2x+12', '-2x² + 2x + 12', '2x+12-2x^2']) assert.equal(grade(Q('2.1661'), v), true, v);
  for (const v of ['-2(x+2)(x-3)', '2x^2-2x-12', '-2x^2+2x-12']) assert.equal(grade(Q('2.1661'), v), false, v);
  for (const v of ['x^2-2x-15', 'x²−2x−15']) assert.equal(grade(Q('2.1672'), v), true, v);
  for (const v of ['(x+3)(x-5)', 'x^2+2x-15']) assert.equal(grade(Q('2.1672'), v), false, v);
});

test('olikhet c > 16', () => {
  for (const v of ['c>16', 'c > 16', '16<c']) assert.equal(grade(Q('2.1670'), v), true, v);
  for (const v of ['c<16', 'c>=16', 'c>4']) assert.equal(grade(Q('2.1670'), v), false, v);
});

test('talsvar, punkter och lösningsmängder', () => {
  const ratt = [['2.1649', '19'], ['2.1650', '-12'], ['2.1651', '2'], ['2.1654', '-5'], ['2.1656', '-10'], ['2.1659', '16'],
    ['2.1662', '-32'], ['2.1663', '-1'], ['2.1664', '8'], ['2.1665', '-4'], ['2.1667', '-8'], ['2.1671', '21,5 m'], ['2.1671', '21,5'],
    ['2.1674', '4,375'], ['2.1674', '4,4 m'], ['2.1675', '-2'], ['2.1676', '-9'], ['2.1677', '5']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1649', '-11'], ['2.1650', '12'], ['2.1651', '5'], ['2.1654', '3'], ['2.1656', '10'], ['2.1662', '32'],
    ['2.1663', '1'], ['2.1667', '8'], ['2.1671', '25'], ['2.1674', '5'], ['2.1675', '2'], ['2.1676', '-3'], ['2.1677', '0']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  for (const [id, a, b2] of [['2.1647', '2', '5'], ['2.1658', '5', '-4'], ['2.1668', '-2', '-24']]) {
    assert.equal(grade(Q(id), a, 0), true, id); assert.equal(grade(Q(id), b2, 1), true, id);
    assert.equal(grade(Q(id), b2, 0), false, id + ' omvänd ordning');
  }
  for (const [id, a, b2] of [['2.1646', '-4', '2'], ['2.1652', '-4', '1,5'], ['2.1660', '-6', '3'], ['2.1669', '-1', '4'], ['2.1673', '-2', '6']]) {
    assert.equal(grade(Q(id), a, 0), true, id); assert.equal(grade(Q(id), b2, 1), true, id);
  }
});

test('flerval', () => {
  for (const id of ['2.1648', '2.1653', '2.1655', '2.1657', '2.1666']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
  }
});

test('32 nya kort', () => assert.equal(nya.length, 32));
