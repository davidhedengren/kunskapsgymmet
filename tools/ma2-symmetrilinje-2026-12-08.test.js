'use strict';
// Ma2 symmetrilinje och extrempunkt (2.1454–2.1485), påfyllnad 2026-12-08.
// Talsvar med enheterna m, cm², m² och kr, koordinater och ett formelsvar.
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
  'fysikVardesiffrorRatt', 'formelTokens', 'formelLatex', 'splitEquation', 'normalizeAnswer']) if (!c[n]) ta(n);
for (const k of ['FORMEL_FN', 'MATTEFUNKTIONER']) { const a = html.indexOf(`const ${k}=`); vm.runInContext(html.slice(a, html.indexOf(';', a) + 1), c); }
vm.runInContext('var delSvarDjup=0', c);
const b = { window: {} };
vm.runInNewContext(fs.readFileSync('uppgifterma2.js', 'utf8'), b);
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 symmetrilinje 2026-12-08');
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

test('talsvar med och utan enhet: rätta godtas och fel underkänns', () => {
  const ratt = [['2.1454', '-3'], ['2.1454', 'x=-3'], ['2.1457', '5'], ['2.1458', '-7'], ['2.1460', '-2'], ['2.1461', '10'],
    ['2.1462', '21'], ['2.1462', '21 m'], ['2.1466', '8'], ['2.1469', '-16'], ['2.1470', '18'], ['2.1471', '25'], ['2.1471', '25 cm²'],
    ['2.1472', '-10'], ['2.1473', '40'], ['2.1476', '-9'], ['2.1477', '20 m'], ['2.1478', '-27'], ['2.1479', '7'], ['2.1480', '200 m²'],
    ['2.1480', '200'], ['2.1481', '16'], ['2.1483', '75 kr'], ['2.1483', '75'], ['2.1484', '50'], ['2.1485', '-6']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1454', '3'], ['2.1457', '4'], ['2.1458', '7'], ['2.1460', '4'], ['2.1461', '6'], ['2.1462', '2'], ['2.1466', '-1'],
    ['2.1469', '1'], ['2.1470', '4'], ['2.1471', '5'], ['2.1472', '10'], ['2.1473', '10'], ['2.1476', '4'], ['2.1477', '40'],
    ['2.1478', '2'], ['2.1479', '3'], ['2.1480', '10'], ['2.1481', '-4'], ['2.1483', '150'], ['2.1484', '5'], ['2.1485', '6']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade svar (koordinater)', () => {
  const fall = [['2.1455', ['5', '1']], ['2.1456', ['-1', '6']], ['2.1463', ['-4', '0']], ['2.1465', ['-2', '-4']],
    ['2.1467', ['3', '5']], ['2.1468', ['2', '-7']], ['2.1474', ['3', '-12']]];
  for (const [id, [a, bb]] of fall) {
    assert.equal(grade(Q(id), a, 0), true, id); assert.equal(grade(Q(id), bb, 1), true, id);
    assert.equal(grade(Q(id), bb, 0), false, id + ' omvänd ordning');
  }
});

test('formelsvar godtar likvärdiga former', () => {
  for (const v of ['(x-2)^2-2', 'f(x)=(x-2)^2-2', 'x^2-4x+2']) assert.equal(grade(Q('2.1482'), v), true, v);
  for (const v of ['(x+2)^2-2', 'x^2-4x-2', '(x-2)^2+2']) assert.equal(grade(Q('2.1482'), v), false, v);
});

test('32 nya kort', () => assert.equal(nya.length, 32));
