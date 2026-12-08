'use strict';
// Ma2 andragradsfunktionens graf (2.1390–2.1421), påfyllnad 2026-12-08.
// Talsvar (även x = 4 och bråk), ordnade svar och lösningsmängder.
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
vm.runInNewContext(fs.readFileSync('uppgifterma2.js', 'utf8'), b);
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 andragrad graf 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i x (med e^(...) som exp). */
c.algebraisktLika = (a, b) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/e\^\(([^)]*)\)/g, 'E($1)')
    .replace(/(\d)([a-zA-Z(])/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/\^/g, '**').replace(/sqrt/g, 'Math.sqrt');
  try {
    const f = (s) => Function('x', 'E', 'return ' + js(s));
    return [0.3, 1.7, -2.2].every((v) => Math.abs(f(a)(v, Math.exp) - f(b)(v, Math.exp)) < 1e-9);
  } catch { return false; }
};


test('talsvar: rätta godtas och fel underkänns', () => {
  const ratt = [['2.1391', '5'], ['2.1392', '-4'], ['2.1393', '7'], ['2.1395', '4'], ['2.1395', 'x=4'], ['2.1397', '1'], ['2.1401', '-1'],
    ['2.1407', '3'], ['2.1409', '-2'], ['2.1410', '0'], ['2.1413', '-1,5'], ['2.1413', '-3/2'], ['2.1418', '6'], ['2.1420', '8']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1391', '6'], ['2.1392', '-1'], ['2.1393', '4'], ['2.1395', '2'], ['2.1397', '2'], ['2.1401', '-2'], ['2.1407', '-1'],
    ['2.1409', '2'], ['2.1410', '2'], ['2.1413', '1,5'], ['2.1418', '-3'], ['2.1420', '4']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade svar', () => {
  const fall = [['2.1394', ['-2', '3']], ['2.1398', ['-1', '-3']], ['2.1403', ['-3', '2']], ['2.1404', ['-1', '-2']], ['2.1405', ['-2', '8']],
    ['2.1408', ['4,5', '1']], ['2.1414', ['-1', '2']], ['2.1415', ['0,5', '-2']], ['2.1419', ['1', '-4,5']]];
  for (const [id, [a, b]] of fall) {
    assert.equal(grade(Q(id), a, 0), true, id); assert.equal(grade(Q(id), b, 1), true, id);
    assert.equal(grade(Q(id), b, 0), false, id + ' omvänd ordning');
  }
  for (const [id, v] of [['2.1412', ['-2', '8', '0']], ['2.1417', ['2', '-4', '-6']]]) v.forEach((x, i) => assert.equal(grade(Q(id), x, i), true, id));
});

test('lösningsmängder', () => {
  for (const id of ['2.1390', '2.1399', '2.1402', '2.1406', '2.1411', '2.1421']) Q(id).rättSvar.forEach((v, i) => {
    assert.equal(grade(Q(id), String(v), i), true, `${id} ${v}`); assert.equal(grade(Q(id), String(v + 1), i), false, `${id} ${v + 1}`);
  });
});

test('32 nya kort', () => assert.equal(nya.length, 32));
