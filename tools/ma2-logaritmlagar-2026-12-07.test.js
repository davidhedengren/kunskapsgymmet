'use strict';
/* Ma2 logaritmlagar, påfyllnad 2026-12-07 (Uppgiftslabbet agent/MA2_LOGARITMLAGAR_2026-12-07.md):
   numeriska svar godtas med och utan enhet och med rimlig avrundning, fel nekas. Korten med en logaritm eller a och b
   som svar använder de redan använda formaten en_logaritm och uttryck (kräver nerdamer i webbläsaren). */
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
vm.runInNewContext(fs.readFileSync('uppgifterma2.js', 'utf8'), b);
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 logaritmlagar 2026-12-07');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};


test('35 kort 2.1291–2.1325, symboliska svar har rätt format', () => {
  assert.equal(nya.length, 35);
  assert.equal(nya[0].id, '2.1291');
  assert.equal(nya.at(-1).id, '2.1325');
  for (const id of ['2.1291', '2.1292', '2.1293', '2.1296', '2.1299', '2.1300', '2.1302']) assert.equal(Q(id).svarFormat, 'en_logaritm', id);
  for (const id of ['2.1318', '2.1319', '2.1324']) assert.equal(Q(id).svarFormat, 'uttryck', id);
});

test('numeriska svar: rätt godtas, fel nekas', () => {
  const ratt = [['2.1294', '3'], ['2.1295', '2'], ['2.1297', '1'], ['2.1298', '3'], ['2.1301', '2'], ['2.1303', '5'],
    ['2.1303', 'x=5'], ['2.1304', '18'], ['2.1305', '3'], ['2.1306', '20'], ['2.1307', '50'], ['2.1308', '5'], ['2.1310', '3'],
    ['2.1311', '4'], ['2.1312', '5'], ['2.1313', '1,301'], ['2.1313', '1,30'], ['2.1314', '1,322'], ['2.1315', '0,544'],
    ['2.1316', '0,9'], ['2.1316', '0,90'], ['2.1317', '2,48'], ['2.1317', '2,5'], ['2.1320', '20'], ['2.1320', '20 dB'],
    ['2.1321', '1000'], ['2.1322', '3'], ['2.1323', '5,6'], ['2.1325', '73'], ['2.1325', '73 dB']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1294', '1000'], ['2.1295', '100'], ['2.1303', '16'], ['2.1308', '-5'], ['2.1310', '-4'], ['2.1312', '-2'],
    ['2.1313', '0,301'], ['2.1314', '0,394'], ['2.1315', '1,146'], ['2.1316', '0,3'], ['2.1317', '0,48'], ['2.1320', '100'],
    ['2.1321', '3'], ['2.1323', '46'], ['2.1325', '140']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});
