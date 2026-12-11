'use strict';
// Felrapporter 2026-12-11 07:56: polära svar i Ma4 (Euler och cos/sin), 4.107 c och faktoriserade svar med andra variabler än x.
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
  'fysikVardesiffrorRatt', 'formelTokens', 'formelLatex', 'splitEquation', 'normalizeAnswer', 'forenklatPolynom', 'sammaForenkladePolynom', 'kvadratkompletteratSvarRatt', 'talLika', 'intervallAv', 'sammaIntervall', 'textNyckel', 'olikhetsDelar', 'polartSvarVarde', 'polartSvarRatt']) if (!c[n]) ta(n);
for (const k of ['FORMEL_FN', 'MATTEFUNKTIONER', 'SPEGLA']) { const a = html.indexOf(`const ${k}=`); vm.runInContext(html.slice(a, html.indexOf(';', a) + 1), c); }
vm.runInContext('var delSvarDjup=0', c);
const b = { window: {} };
vm.runInNewContext(fs.readFileSync('uppgiftermato2.js', 'utf8'), b);
const nya = b.window.BANKMATO2;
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

test('4.205 godtar polär form både med Eulers formel och med cos och sin', () => {
  const q = Q('4.205');
  for (const v of ['2sqrt(2)e^(i*7pi/12)', '2√2e^(i7π/12)', '2sqrt(2)(cos(7pi/12)+i sin(7pi/12))', '2√2(cos(105°)+i sin(105°))'])
    assert.equal(grade(q, v, 0), true, v);
  for (const v of ['e^(i7π/12)', 'cos(7π/12)+i sin(7π/12)']) assert.equal(grade(q, v, 1), true, v);
  const re = 2 * Math.SQRT2 * Math.cos(7 * Math.PI / 12), im = 2 * Math.SQRT2 * Math.sin(7 * Math.PI / 12);
  assert.equal(grade(q, `${re}+${im}i`, 0), false, 'rektangulär form');
  assert.equal(grade(q, '2sqrt(2)e^(i*5pi/12)', 0), false, 'fel argument');
});

test('frågor med 0 ≤ v < 2π kräver argumentet i intervallet', () => {
  assert.equal(grade(Q('4.87'), '2e^(i7π/6)', 2), true);
  assert.equal(grade(Q('4.87'), '2(cos(7π/6)+i sin(7π/6))', 2), true);
  assert.equal(grade(Q('4.87'), '2e^(-i5π/6)', 2), false);
  assert.equal(grade(Q('4.301'), '3(cos(3π/2)+i sin(3π/2))', 1), true);
  assert.equal(grade(Q('4.430'), '6(cos(-π/12)+i sin(-π/12))', 0), true);
});

test('4.107 c rättas som |1/z| = 1/2', () => {
  const q = Q('4.107');
  assert.equal(grade(q, '0,5', 2), true); assert.equal(grade(q, '1/2', 2), true); assert.equal(grade(q, '1', 2), false);
});

test('faktoriserade svar får ha andra variabler än x', () => {
  const a = html.indexOf('function faktoriseratSvarRatt('), kod = html.slice(a, html.indexOf('\n}', a));
  assert.doesNotMatch(kod, /Okänd variabel/);
  assert.match(kod, /for\(const v of p0\.variables\(\)\)/);
  assert.match(kod, /nerdamer\.diff\(p,v\)/);
});
