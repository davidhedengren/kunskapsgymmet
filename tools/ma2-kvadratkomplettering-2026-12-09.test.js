'use strict';
// Ma2 kvadratkomplettering (2.1582–2.1613), påfyllnad 2026-12-09.
// Format för kvadratkompletterad form, förenklat polynom, olikhet, talsvar, punkter och lösningsmängder.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 kvadratkomplettering 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i x. */
c.algebraisktLika = (a, b) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/^(f\(x\)|y)=/, '').replace(/,/g, '.').replace(/-\(/g, '-1*(')
    .replace(/(\d)([a-zA-Z(])/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/\)x/g, ')*x').replace(/(^|\()-/g, '$10-').replace(/\^/g, '**');
  try {
    const f = (s) => Function('x', 'return ' + js(s));
    return [0.3, 1.7, -2.2].every((v) => Math.abs(f(a)(v) - f(b)(v)) < 1e-9);
  } catch { return false; }
};
/* Formatet kvadratkompletterat rättas i appen med nerdamer, som laddas från CDN och inte finns här. Testet kontrollerar
   därför att korten har formatet och att facit står som en enda kvadrat med x och lutningen 1, plus en konstant. */
test('kvadratkompletterad form: format och facit', () => {
  for (const id of ['2.1583', '2.1584', '2.1594', '2.1602', '2.1604']) {
    const q = Q(id);
    assert.deepEqual([q.svarstyp, q.svarFormat], ['uttryck', 'kvadratkompletterat'], id);
    assert.match(q.rättSvar, /^(\d+)?\(x[+-]\d+(,\d+)?\)\^2[+-]\d+(,\d+)?$/, id);
  }
});

test('förenklat polynom', () => {
  for (const v of ['x^2-12x+38', 'x² − 12x + 38']) assert.equal(grade(Q('2.1593'), v), true, v);
  for (const v of ['(x-6)^2+2', 'x^2-12x+36', 'x^2+12x+38']) assert.equal(grade(Q('2.1593'), v), false, v);
});

test('olikhet k > 9', () => {
  for (const v of ['k>9', 'k > 9', '9<k']) assert.equal(grade(Q('2.1610'), v), true, v);
  for (const v of ['k<9', 'k>=9', 'k>3']) assert.equal(grade(Q('2.1610'), v), false, v);
});

test('talsvar, punkter och lösningsmängder', () => {
  const ratt = [['2.1582', '49'], ['2.1585', '4'], ['2.1588', '12'], ['2.1592', '64'], ['2.1597', '14'], ['2.1600', '-8'],
    ['2.1605', '21 m'], ['2.1606', '28'], ['2.1607', '200 m²'], ['2.1607', '200'], ['2.1611', '98'], ['2.1612', '6'], ['2.1613', '8']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1582', '7'], ['2.1585', '2'], ['2.1600', '8'], ['2.1605', '2'], ['2.1607', '10'], ['2.1611', '7'], ['2.1612', '10']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  assert.equal(grade(Q('2.1587'), '-5', 0), true); assert.equal(grade(Q('2.1587'), '-3', 1), true);
  assert.equal(grade(Q('2.1587'), '-3', 0), false);
  for (const v of ['3+sqrt(5)', '3+√5', '5,24']) assert.equal(grade(Q('2.1598'), v, 1), true, '2.1598 ' + v);
  assert.equal(grade(Q('2.1598'), '6', 1), false);
});

test('32 nya kort', () => assert.equal(nya.length, 32));
