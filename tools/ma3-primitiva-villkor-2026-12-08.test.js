'use strict';
// Ma3c primitiva funktioner med villkor (3.1465–3.1496), påfyllnad 2026-12-08.
// Talsvar, svar med enhet och uttryckssvar.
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
  'fysikVardesiffrorRatt', 'formelTokens', 'formelLatex']) if (!c[n]) ta(n);
for (const k of ['FORMEL_FN', 'MATTEFUNKTIONER']) { const a = html.indexOf(`const ${k}=`); vm.runInContext(html.slice(a, html.indexOf(';', a) + 1), c); }
vm.runInContext('var delSvarDjup=0', c);
const b = { window: {} };
vm.runInNewContext(fs.readFileSync('uppgiftermato1.js', 'utf8'), b);
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 primitiva_villkor 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i x (med e^(...) som exp). */
c.algebraisktLika = (a, b) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/e\^\(([^)]*)\)/g, 'E($1)')
    .replace(/(\d)([a-zA-Z(])/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/\^/g, '**');
  try {
    const f = (s) => Function('x', 'E', 'return ' + js(s));
    return [0.3, 1.7, -2.2].every((v) => Math.abs(f(a)(v, Math.exp) - f(b)(v, Math.exp)) < 1e-9);
  } catch { return false; }
};

test('rätta talsvar godtas', () => {
  const ratt = [['3.1465', '2'], ['3.1466', '4'], ['3.1468', '5'], ['3.1471', '16'], ['3.1471', '16 cm'], ['3.1472', '3'], ['3.1474', '-5'],
    ['3.1476', '20'], ['3.1480', '8'], ['3.1481', '17'], ['3.1483', '15,2'], ['3.1484', '1'], ['3.1486', '72'], ['3.1487', '8900'],
    ['3.1490', '13,25'], ['3.1491', '13'], ['3.1492', '5'], ['3.1494', '5'], ['3.1495', '-16'], ['3.1496', '12']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
});

test('fel talsvar underkänns', () => {
  const fel = [['3.1465', '10'], ['3.1466', '5'], ['3.1468', '1'], ['3.1471', '4'], ['3.1472', '7'], ['3.1474', '-3'], ['3.1476', '57'],
    ['3.1480', '6'], ['3.1481', '12'], ['3.1483', '8,2'], ['3.1484', '-1'], ['3.1486', '32'], ['3.1487', '3900'], ['3.1490', '2'],
    ['3.1491', '7'], ['3.1492', '3'], ['3.1494', '10'], ['3.1495', '16'], ['3.1496', '-2']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('uttryckssvar', () => {
  for (const [id, v, ok] of [['3.1470', '2x+1', true], ['3.1470', 'F(x)=2x+1', true], ['3.1470', '2x', false],
    ['3.1475', 'x^3+x+6', true], ['3.1475', 'x^3+x', false], ['3.1477', 'x^4-3x^2+4', true], ['3.1477', 'x^4-3x^2+2', false],
    ['3.1478', '2e^(3x)+3', true], ['3.1478', '2e^(3x)+5', false], ['3.1479', 'x^3/3-x+4', true], ['3.1479', 'x^3-x+4', false],
    ['3.1482', 'x^2-3', true], ['3.1482', 'x^2+1', false], ['3.1488', '3x^2-6x+5', true], ['3.1488', '3x^2-6x+2', false],
    ['3.1489', 'x^2-2x+9', true], ['3.1489', 'x^2-2x+12', false], ['3.1493', 'x^3-3x+1', true], ['3.1493', 'x^3-3x-1', false]])
    assert.equal(grade(Q(id), v), ok, `${id} ${v}`);
});

test('32 nya kort', () => assert.equal(nya.length, 32));
