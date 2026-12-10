'use strict';
// Ma3c deriveringsregler (2.1730–2.1761), andra påfyllnaden 2026-12-10 (omgång 31).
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 deriveringsregler 2 2026-12-10');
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
  assert.equal(nya[0].id, '2.1730'); assert.equal(nya[31].id, '2.1761');
});

test('derivator rättas som uttryck', () => {
  const ratt = [['2.1730', '21x^2'], ['2.1731', '2x-9'], ['2.1732', '20x^4-3x^2'], ['2.1733', '12x'], ['2.1734', '0,5x^2'],
    ['2.1736', '-4x^3'], ['2.1741', '2+2x+3x^2'], ['2.1743', '-4/x^3'], ['2.1744', '-2x+4'], ['2.1745', '2x+3'],
    ['2.1746', '12x+1'], ['2.1752', '4x^3+4x'], ['2.1761', 'x^2-4x+3']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1730', '7x^2'], ['2.1731', '2x-9+4'], ['2.1732', '20x^4-x^3'], ['2.1736', '1-4x^3'], ['2.1743', '4/x^3'],
    ['2.1744', '4-x'], ['2.1745', '2x+4'], ['2.1752', '2x^2+2'], ['2.1761', 'x^2-4x']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  /* Rötter, variabeln t och tangentens ekvation rättas av nerdamer i appen; testets ersättning klarar bara polynom i x. */
  assert.equal(Q('2.1735').rättSvar, '20-10t'); assert.equal(Q('2.1742').rättSvar, '1/(2*sqrt(x))+1');
  assert.equal(Q('2.1756').rättSvar, 'y=x-2');
});

test('talsvar och lösningar', () => {
  const ratt = [['2.1737', '15'], ['2.1738', '-8'], ['2.1740', '-24'], ['2.1747', '2,5'], ['2.1748', '-16'], ['2.1749', '17'],
    ['2.1751', '24'], ['2.1755', '20'], ['2.1759', '192']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1737', '56'], ['2.1738', '8'], ['2.1740', '24'], ['2.1747', '20'], ['2.1748', '16'], ['2.1749', '-17'],
    ['2.1751', '16'], ['2.1755', '12'], ['2.1759', '64']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  for (const [id, r] of [['2.1753', [0, 2]], ['2.1754', [1, 3]], ['2.1757', [-2, 1]], ['2.1758', [-3, 3]], ['2.1760', [-2, 6]]]) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v), i), true, id + ' ' + v));
  }
});

test('flerval', () => {
  for (const id of ['2.1739', '2.1750']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
  }
});
