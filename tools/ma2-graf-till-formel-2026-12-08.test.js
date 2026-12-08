'use strict';
// Ma2 från graf till formel (2.1422–2.1453), påfyllnad 2026-12-08.
// Talsvar, ordnade svar, lösningsmängd och formelsvar (format uttryck; faktoriserat och kvadratkompletterat finns i appen).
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 graf till formel 2026-12-08');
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

test('talsvar: rätta godtas och fel underkänns', () => {
  const ratt = [['2.1422', '5'], ['2.1422', 'c=5'], ['2.1425', '-3'], ['2.1426', '7'], ['2.1429', '0,5'], ['2.1429', '1/2'],
    ['2.1433', '-4'], ['2.1443', '-5'], ['2.1448', '4,5'], ['2.1449', '4,55'], ['2.1449', '4,55 m']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1422', '-5'], ['2.1425', '3'], ['2.1426', '6'], ['2.1429', '2'], ['2.1433', '4'], ['2.1443', '5'],
    ['2.1448', '-1'], ['2.1449', '4,4']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade svar', () => {
  const fall = [['2.1436', ['-4', '3']], ['2.1438', ['-2', '-3']], ['2.1450', ['-5', '6']]];
  for (const [id, [a, bb]] of fall) {
    assert.equal(grade(Q(id), a, 0), true, id); assert.equal(grade(Q(id), bb, 1), true, id);
    assert.equal(grade(Q(id), bb, 0), false, id + ' omvänd ordning');
  }
  ['-0,5', '1,5', '2'].forEach((x, i) => assert.equal(grade(Q('2.1446'), x, i), true, '2.1446'));
});

test('lösningsmängd', () => {
  Q('2.1453').rättSvar.forEach((v, i) => {
    assert.equal(grade(Q('2.1453'), String(v), i), true, `2.1453 ${v}`);
    assert.equal(grade(Q('2.1453'), String(v + 1), i), false, `2.1453 ${v + 1}`);
  });
});

test('formelsvar med formatet uttryck godtar likvärdiga former', () => {
  const ratt = [['2.1432', 'x^2+2'], ['2.1432', 'f(x)=x^2+2'], ['2.1435', '-x^2-2x+3'], ['2.1435', '-(x+1)^2+4'],
    ['2.1437', 'y=-2x^2+6'], ['2.1439', '0,5(x+2)^2'], ['2.1439', '0.5x^2+2x+2'], ['2.1441', 'x^2-4x+5'],
    ['2.1442', '-0,25x^2+4'], ['2.1442', '-0.25(x+4)(x-4)'], ['2.1444', '2x^2+8x+5'], ['2.1445', '-2x^2+12x-10'],
    ['2.1447', '-0,25(x-4)^2+6'], ['2.1451', 'x^2-4x+1'], ['2.1452', '0,5x^2-4x+6']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1432', 'x^2-2'], ['2.1435', '-(x-1)^2+4'], ['2.1437', '2x^2+6'], ['2.1439', '(x+2)^2'],
    ['2.1441', 'x^2+4x+5'], ['2.1442', '-4x^2+4'], ['2.1444', '2(x-2)^2-3'], ['2.1445', '2(x-1)(x-5)'],
    ['2.1447', '-0,25(x+4)^2+6'], ['2.1451', 'x^2+4x+1'], ['2.1452', '0,5(x+2)(x+6)']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('formaten faktoriserat och kvadratkompletterat finns i självrättningen', () => {
  for (const [id, fmt] of [['2.1424', 'kvadratkompletterat'], ['2.1427', 'faktoriserat'], ['2.1430', 'faktoriserat'], ['2.1434', 'faktoriserat']]) {
    assert.equal(Q(id).svarFormat, fmt, id);
    assert.ok(html.includes(`case "${fmt}":`), fmt);
  }
});

test('32 nya kort', () => assert.equal(nya.length, 32));
