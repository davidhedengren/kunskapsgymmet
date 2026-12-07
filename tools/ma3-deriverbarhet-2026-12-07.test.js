'use strict';
/* Ma3 deriverbarhet, påfyllnad 2026-12-07 (Uppgiftslabbet agent/MA3_DERIVERBARHET_2026-12-07.md):
   rätta svar godtas med och utan enhet och med rimlig avrundning, fel nekas, svaren med två delar rättas i ordning och mängdsvaret i valfri ordning. */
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
const b = { window: {} };
vm.runInNewContext(fs.readFileSync('uppgiftermato1.js', 'utf8'), b);
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 deriverbarhet 2026-12-07');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('25 kort 3.1380–3.1404', () => {
  assert.equal(nya.length, 25);
  assert.equal(nya[0].id, '3.1380');
  assert.equal(nya.at(-1).id, '3.1404');
  assert.deepEqual([...Q('3.1403').kurs], ['1c']);
});

test('rätta svar godtas, fel nekas', () => {
  const ratt = [['3.1380', '3'], ['3.1380', 'x=3'], ['3.1381', '2'], ['3.1382', '6'], ['3.1382', '6 m/s'], ['3.1383', '2'],
    ['3.1386', '6'], ['3.1387', '1'], ['3.1389', '2'], ['3.1391', '2'], ['3.1392', '6'], ['3.1397', '-2'], ['3.1397', 'c=-2'],
    ['3.1401', '13'], ['3.1402', '-2,5']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['3.1380', '4'], ['3.1381', '3'], ['3.1382', '4'], ['3.1383', '6'], ['3.1386', '5,99'], ['3.1387', '0,4'],
    ['3.1389', '3'], ['3.1391', '6'], ['3.1392', '9'], ['3.1397', '2'], ['3.1401', '7'], ['3.1402', '2,5']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade svar rättas per del', () => {
  for (const [id, a, b2] of [['3.1394', '12', '6'], ['3.1396', '2', '-1'], ['3.1399', '-1', '-4']]) {
    assert.equal(grade(Q(id), a, 0), true, id);
    assert.equal(grade(Q(id), b2, 1), true, id);
    assert.equal(grade(Q(id), b2, 0), false, id);
  }
});
