'use strict';
// Ma2 potensregler (2.1774–2.1805), påfyllnad 2026-12-09 (omgång 16).
// Förenklade uttryck i x, y, a och b (format uttryck), talsvar, bråk, enheten s och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 potensregler 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};
/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i x, y, a och b. */
c.algebraisktLika = (u, v) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/(\d)([a-z(])/g, '$1*$2').replace(/\)\(/g, ')*(')
    .replace(/([xyab])([xyab(])/g, '$1*$2').replace(/([xyab])([xyab])/g, '$1*$2').replace(/\^\((-?[\d./]+)\)/g, '**($1)').replace(/\^(-?[\d.]+)/g, '**($1)');
  try {
    const f = (s) => Function('x', 'y', 'a', 'b', 'return ' + js(s));
    return [[1.3, 0.7, 2.1, 1.6], [2.4, 1.9, 0.8, 3.2]].every((p) => Math.abs(f(u)(...p) - f(v)(...p)) < 1e-9 * Math.max(1, Math.abs(f(v)(...p))));
  } catch { return false; }
};

test('förenklade uttryck: likvärdiga skrivsätt godtas, fel exponent underkänns', () => {
  const ratt = [['2.1774', 'x^10'], ['2.1775', 'y^9'], ['2.1776', 'b^12'], ['2.1779', '12x^7'], ['2.1779', '12*x^7'], ['2.1780', '8y^3'],
    ['2.1785', '3a^4'], ['2.1786', 'x^8y^12'], ['2.1786', 'x^8*y^12'], ['2.1787', 'x^4'], ['2.1788', '3/x^5'], ['2.1793', '4a^6/b^2'],
    ['2.1796', '2x^2y^5'], ['2.1798', '5a^3'], ['2.1802', 'x^2'], ['2.1805', '20/3']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1774', 'x^24'], ['2.1775', 'y^4'], ['2.1776', 'b^7'], ['2.1779', '7x^7'], ['2.1779', '12x^10'], ['2.1780', '2y^3'],
    ['2.1785', '3a^3'], ['2.1786', 'x^6y^7'], ['2.1787', 'x^5'], ['2.1788', '3/x'], ['2.1793', '2a^6/b^2'], ['2.1796', '2x^8y^5'],
    ['2.1798', '5a^6'], ['2.1802', 'x'], ['2.1805', '4']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('talsvar', () => {
  const ratt = [['2.1778', '6'], ['2.1781', '10'], ['2.1782', '32'], ['2.1784', '0,01'], ['2.1784', '1/100'], ['2.1789', '9'],
    ['2.1790', '0,25'], ['2.1790', '1/4'], ['2.1791', '8'], ['2.1792', '32768'], ['2.1792', '32 768'], ['2.1794', '500'], ['2.1794', '500 s'],
    ['2.1797', '7'], ['2.1799', '2,25'], ['2.1799', '9/4'], ['2.1801', '3'], ['2.1803', '20'], ['2.1804', '65']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1778', '18'], ['2.1781', '512'], ['2.1782', '5'], ['2.1784', '-100'], ['2.1789', '18'], ['2.1790', '-8'], ['2.1791', '6'],
    ['2.1792', '15'], ['2.1794', '5000'], ['2.1797', '13'], ['2.1799', '0,44'], ['2.1801', '1'], ['2.1803', '19'], ['2.1804', '45']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('flerval', () => {
  for (const id of ['2.1777', '2.1783', '2.1795', '2.1800']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), id);
  }
});

test('32 nya kort', () => assert.equal(nya.length, 32));
