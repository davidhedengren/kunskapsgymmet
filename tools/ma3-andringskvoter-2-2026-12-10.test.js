'use strict';
// Ma3c ändringskvoter (2.1762–2.1793), andra påfyllnaden 2026-12-10 (omgång 47).
// Talsvar och svar i flera delar rättas med appens rättning; flerval kontrolleras.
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
vm.runInNewContext(fs.readFileSync('uppgiftermato1.js', 'utf8'), b);
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 andringskvoter 2 2026-12-10');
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
  assert.equal(nya[0].id, '2.1762'); assert.equal(nya[31].id, '2.1793');
});

test('talsvar rättas, även med enhet och decimalkomma', () => {
  const ratt = [['2.1762', '-0,5'], ['2.1762', '-1/2'], ['2.1763', '550'], ['2.1763', '550 m/min'], ['2.1764', '1,4'], ['2.1764', '7/5'],
    ['2.1765', '-9'], ['2.1766', '14'], ['2.1767', '3,5'], ['2.1769', '25'], ['2.1769', '25 km/h'], ['2.1770', '-30'],
    ['2.1771', '4,5'], ['2.1773', '13,6'], ['2.1774', '13'], ['2.1775', '-6'], ['2.1776', '14/3'], ['2.1776', '4,67'],
    ['2.1777', '12'], ['2.1777', '12 m/s'], ['2.1779', '-7,5'], ['2.1780', '7,5'], ['2.1781', '-1,5'], ['2.1782', '121'],
    ['2.1782', '121,3'], ['2.1784', '0,5'], ['2.1785', '11'], ['2.1786', '530'], ['2.1787', '1,25'], ['2.1788', '2,5'],
    ['2.1790', '97,5'], ['2.1791', '9']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1762', '0,5'], ['2.1763', '6600'], ['2.1764', '6'], ['2.1765', '9'], ['2.1766', '-2'], ['2.1767', '7'],
    ['2.1769', '35'], ['2.1770', '30'], ['2.1771', '1,5'], ['2.1774', '26'], ['2.1775', '6'], ['2.1776', '7'],
    ['2.1777', '8'], ['2.1779', '7,5'], ['2.1780', '30'], ['2.1781', '1,5'], ['2.1782', '364'], ['2.1784', '1,5'],
    ['2.1785', '6'], ['2.1786', '620'], ['2.1787', '2'], ['2.1788', '5'], ['2.1790', '78'], ['2.1791', '8']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('svar i flera delar och flerval', () => {
  for (const [id, r, fel] of [['2.1778', [320, 560], [960, 1680]], ['2.1789', [3, -2], [12, 25]], ['2.1792', [2, 5], [5, 2]]]) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v), i), true, id + ' ' + v));
    fel.forEach((v, i) => assert.equal(grade(Q(id), String(v), i), false, id + ' fel ' + v));
  }
  assert.equal(Q('2.1793').svarsstruktur, 'mängd');
  for (const id of ['2.1768', '2.1772', '2.1783']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.equal(q.alternativ[0].ratt, false, id);
  }
});
