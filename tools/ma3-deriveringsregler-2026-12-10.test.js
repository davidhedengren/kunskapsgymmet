'use strict';
// Ma3c deriveringsregler (2.1698–2.1729), påfyllnad 2026-12-10 (omgång 30).
// Derivator rättas som uttryck, talsvar och lösningar med appens rättning, och flerval.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 deriveringsregler 2026-12-10');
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
  assert.equal(nya[0].id, '2.1698'); assert.equal(nya[31].id, '2.1729');
});

test('derivator rättas som uttryck', () => {
  const ratt = [['2.1698', '10x'], ['2.1699', '4x^3-6'], ['2.1700', '2x+6x^2'], ['2.1701', '-3+2x'], ['2.1702', 'x^4'],
    ['2.1704', 'x+4'], ['2.1708', '-4'], ['2.1709', '12x^3'], ['2.1711', '-3/x^2'], ['2.1712', '3x^2+6x'], ['2.1713', '2x-6'],
    ['2.1719', 'x^2-x+1']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1698', '5x'], ['2.1699', '4x^3'], ['2.1701', '2x-3+8'], ['2.1709', '12x^3-2'], ['2.1711', '3/x^2'],
    ['2.1712', '3x^2+3'], ['2.1713', '2x-3']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  /* Rötter och variabeln t rättas av nerdamer i appen; testets ersättning klarar bara polynom i x. */
  assert.equal(Q('2.1703').rättSvar, '8t+3'); assert.equal(Q('2.1710').rättSvar, '2/sqrt(x)');
  assert.equal(Q('2.1720').svarFormat, 'uttryck');
});

test('talsvar och lösningar', () => {
  const ratt = [['2.1706', '10'], ['2.1707', '14'], ['2.1714', '1'], ['2.1715', '-5'], ['2.1716', '-6'], ['2.1717', '25,1'],
    ['2.1717', '25,13'], ['2.1722', '13'], ['2.1723', '0,5'], ['2.1724', '30'], ['2.1727', '25'], ['2.1729', '-9']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1706', '21'], ['2.1707', '-10'], ['2.1714', '18'], ['2.1715', '5'], ['2.1716', '6'], ['2.1717', '8'],
    ['2.1722', '7'], ['2.1723', '2'], ['2.1724', '45'], ['2.1727', '5'], ['2.1729', '9']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  for (const [id, r] of [['2.1721', [-2, 2]], ['2.1725', [3, -2]], ['2.1726', [5, 6]], ['2.1728', [3, -9]]]) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v), i), true, id + ' ' + v));
  }
});

test('flerval', () => {
  for (const id of ['2.1705', '2.1718']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
  }
});
