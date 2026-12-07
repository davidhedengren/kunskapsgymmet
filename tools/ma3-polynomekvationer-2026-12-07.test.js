'use strict';
/* Ma3c polynomekvationer, påfyllnad 2026-12-07 (Uppgiftslabbet agent/MA3_POLYNOMEKVATIONER_2026-12-07.md):
   rätta svar godtas med och utan enhet och med rimlig avrundning, lösningsmängder i valfri ordning, ordnade svar per del; fel nekas. */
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 polynomekvationer 2026-12-07');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};
/* Mängdsvar: varje elevsvar ska matcha något rätt värde, och alla rätta värden ska täckas. */
const mangd = (t, svar) => {
  const kvar = t.rättSvar.map((_, i) => i);
  for (const v of svar) {
    const j = kvar.findIndex((i) => grade(t, v, i));
    if (j < 0) return false;
    kvar.splice(j, 1);
  }
  return kvar.length === 0;
};

test('31 kort 1.1177–1.1207', () => {
  assert.equal(nya.length, 31);
  assert.equal(nya[0].id, '1.1177');
  assert.equal(nya.at(-1).id, '1.1207');
});

test('enkla svar: rätt godtas, fel nekas', () => {
  const ratt = [['1.1179', '3'], ['1.1179', 'x=3'], ['1.1184', '0'], ['1.1186', '4'], ['1.1186', '4 cm'], ['1.1187', '2'], ['1.1193', '1'],
    ['1.1194', '2'], ['1.1194', 'a=2'], ['1.1198', '0'], ['1.1200', '3'], ['1.1200', '3 cm'], ['1.1201', '2'], ['1.1202', '3'], ['1.1205', '9']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1179', '27'], ['1.1184', '2'], ['1.1186', '8'], ['1.1187', '3'], ['1.1193', '3'], ['1.1194', '-2'], ['1.1198', '2'],
    ['1.1200', '4'], ['1.1201', '3'], ['1.1202', '4'], ['1.1205', '3']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('lösningsmängder i valfri ordning', () => {
  assert.equal(mangd(Q('1.1177'), ['5', '-1', '0']), true);
  assert.equal(mangd(Q('1.1183'), ['2', '-2']), true);
  assert.equal(mangd(Q('1.1190'), ['1', '-2', '0']), true);
  assert.equal(mangd(Q('1.1196'), ['1,532', '-1,879', '0,347']), true);
  assert.equal(mangd(Q('1.1199'), ['3', '-3']), true);
  assert.equal(mangd(Q('1.1206'), ['3', '1', '-1']), true);
  assert.equal(mangd(Q('1.1177'), ['5', '1', '0']), false);
  assert.equal(mangd(Q('1.1196'), ['1,6', '-1,8', '0,4']), false);
});

test('ordnade svar per del', () => {
  assert.equal(grade(Q('1.1207'), '-4', 0), true);
  assert.equal(grade(Q('1.1207'), '4', 1), true);
  assert.equal(grade(Q('1.1207'), '4', 0), false);
});
