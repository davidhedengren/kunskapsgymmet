'use strict';
// Ma3c derivata_potens (2.1538–2.1569), påfyllnad 2026-12-08.
// Talsvar, bråksvar, uttryckssvar (derivator och tangentens ekvation) och ordnade svar.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 derivata_potens 2026-12-08');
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
  const ratt = [['2.1541', '1'], ['2.1542', '-2'], ['2.1543', '-1'], ['2.1545', '3'], ['2.1545', '3 m/s'], ['2.1548', '-3'], ['2.1549', '5'],
    ['2.1550', '3,5'], ['2.1551', '9'], ['2.1552', '0,5'], ['2.1552', '1/2'], ['2.1555', '1/12'], ['2.1555', '0,0833'], ['2.1556', '-15'],
    ['2.1558', '-12'], ['2.1559', '3'], ['2.1561', '36'], ['2.1562', '160'], ['2.1563', '4'], ['2.1564', '4'], ['2.1565', '-1/16'],
    ['2.1565', '-0,0625'], ['2.1566', '48'], ['2.1568', '1,41'], ['2.1568', '1,414'], ['2.1569', '27']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
});

test('fel talsvar underkänns', () => {
  const fel = [['2.1541', '2'], ['2.1542', '2'], ['2.1543', '1'], ['2.1545', '6'], ['2.1548', '3'], ['2.1549', '4'], ['2.1550', '4,5'],
    ['2.1551', '3'], ['2.1552', '2'], ['2.1555', '1/4'], ['2.1556', '15'], ['2.1558', '12'], ['2.1559', '6'], ['2.1561', '6'],
    ['2.1562', '40'], ['2.1563', '1'], ['2.1564', '8'], ['2.1565', '1/16'], ['2.1566', '4'], ['2.1568', '2'], ['2.1569', '54']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('uttryckssvar', () => {
  for (const [id, v, ok] of [['2.1540', '-2x^(-3)', true], ['2.1540', '-2/x^3', true], ['2.1540', '-2x^(-1)', false],
    ['2.1553', 'x/4+1', true], ['2.1553', 'y=x/4+1', true], ['2.1553', '0,25x+1', true], ['2.1553', 'x/4+2', false],
    ['2.1554', '1-3/x^2', true], ['2.1554', '1-3x^(-2)', true], ['2.1554', '2x-3/x^2', false]])
    assert.equal(grade(Q(id), v), ok, `${id} ${v}`);
});

test('ordnade svar', () => {
  for (const [id, v] of [['2.1547', [5, -2]], ['2.1560', [1, 4]], ['2.1567', [4, -1]]]) {
    assert.equal(grade(Q(id), String(v[0]), 0), true, id); assert.equal(grade(Q(id), String(v[1]), 1), true, id);
    assert.equal(grade(Q(id), String(v[1]), 0), false, id);
  }
});

test('32 nya kort', () => assert.equal(nya.length, 32));
