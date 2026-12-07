'use strict';
/* Påfyllnad 2026-12-07 (Uppgiftslabbet agent/PAFYLLNAD_EXP_SINUS_2026-12-07.md): 31 kort i Ma2 exponentialekvationer
   (2.1237–2.1249), Ma3 sinussatsen med två fall (4.627–4.634) och exp-tillämpningar (2.1308–2.1317).
   Rättningen godtar rätt svar i vanliga skrivsätt och nekar typiska fel. kgInstruktion läggs till frågan som i appen,
   så att ”Svara exakt.” stoppar avrundningsregeln (0,5 får inte godtas som 1). */
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), vm = require('vm');
const html = fs.readFileSync('index.html', 'utf8'), c = vm.createContext({});
vm.runInContext(html.slice(html.indexOf('const SI_PREFIX='), html.indexOf('\nfunction numerisktSvar(')), c);
const names = ['raknTolka', 'normalizeDecimalComma', 'explicitMultiplikation', 'isPureNumberExpression', 'numericValue', 'tillNerdamer',
  'normalizeMathInput', 'rotListor', 'rotVarde', 'latexToPlain', 'helTalvarde', 'normaliseraGrundpotens', 'utanEnhet', 'rotListaRatt',
  'formatRatt', 'enhetsJamforelse', 'rentNumerisktSvar', 'talAv', 'hogerled', 'naraNog', 'numerisktSvar', 'friAvrundningRatt',
  'metadataForDel', 'expandGameTask', 'faltVarde', 'faltFlagga', 'svarsPlan', 'arLatexSvar', 'latexElevsvar', 'delSvarRatt',
  'delSvarRattBas', 'stadaSvar', 'enhetMedOrd', 'skrivetMattal', 'fysikVardesiffror', 'fysikVardesiffrorRatt', 'formelTokens',
  'arEnhetsord', 'delaEnhet', 'formelLatex'];
for (const name of ['ENHETSBASER', 'ENHETSORD']) { const i = html.indexOf('const ' + name + '='); vm.runInContext(html.slice(i, html.indexOf('\n', i)), c); }
let i = html.indexOf('const FORMEL_FN='); vm.runInContext(html.slice(i, html.indexOf(';', i) + 1), c);
for (const n of names) { const a = html.indexOf(`function ${n}(`); assert.ok(a >= 0, n); vm.runInContext(html.slice(a, html.indexOf('\n}', a) + 2), c); }
i = html.indexOf('const MATTEFUNKTIONER='); vm.runInContext(html.slice(i, html.indexOf(';', i) + 1), c);
i = html.indexOf('function kgInstruktionerIn('); vm.runInContext(html.slice(i, html.indexOf('\n}', i) + 2), c);

const ladda = (fil, namn) => { const b = { window: {} }; vm.runInNewContext(fs.readFileSync(fil, 'utf8'), b); return c.kgInstruktionerIn(b.window[namn]); };
const MA2 = ladda('uppgifterma2.js', 'BANKMA2'), MA3 = ladda('uppgiftermato1.js', 'BANKMATO1');
const q = (bank, id, omr) => bank.find((x) => x.id === id && x.omr === omr);
function grade(t, value, idx = 0) {
  const many = Array.isArray(t.rättSvar) && t.svarstyp === 'flera_delar', f = (x) => (many && Array.isArray(x) ? x[idx] : x);
  return c.delSvarRatt(value, many ? t.rättSvar[idx] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, idx, f(t.svarFormat));
}
const E = (id) => q(MA2, id, 'exponentialekvationer'), S = (id) => q(MA3, id, 'sinussatsen_tva_fall'), X = (id) => q(MA3, id, 'exp_tillampningar');

test('alla 31 kort finns i rätt område med påfyllnadsmärkningen', () => {
  const ids = (bank, omr, a, b, kap) => bank.filter((x) => x.omr === omr && x.tillagd === 'påfyllnad 2026-12-07' && x.kap === kap).length;
  assert.equal(ids(MA2, 'exponentialekvationer', 0, 0, 2), 13);
  assert.equal(ids(MA3, 'sinussatsen_tva_fall', 0, 0, 4), 8);
  assert.equal(ids(MA3, 'exp_tillampningar', 0, 0, 2), 10);
});

test('Ma2 exponentialekvationer: rätt godtas, fel nekas', () => {
  for (const [id, v] of [['2.1237', '-2'], ['2.1237', 'x=-2'], ['2.1238', '4'], ['2.1239', '2'], ['2.1240', '0'], ['2.1242', '3'],
    ['2.1243', '0,5'], ['2.1243', '1/2'], ['2.1244', '10'], ['2.1244', '10 år'], ['2.1245', '5'], ['2.1246', '14'], ['2.1247', '22,4'],
    ['2.1247', '22,4 h'], ['2.1248', '1'], ['2.1249', '5']]) assert.equal(grade(E(id), v), true, id + ' ' + v);
  for (const [id, v] of [['2.1237', '2'], ['2.1238', '3'], ['2.1239', '10'], ['2.1240', '1'], ['2.1242', '1,5'], ['2.1243', '1'],
    ['2.1243', '3'], ['2.1244', '9'], ['2.1244', '9,63'], ['2.1245', '4'], ['2.1246', '13'], ['2.1247', '18'], ['2.1248', '0'],
    ['2.1249', '32']]) assert.equal(grade(E(id), v), false, id + ' ' + v);
  assert.equal(E('2.1241').svarstyp, 'alternativ');
});

test('Ma3 sinussatsen med två fall: rätt godtas, fel nekas, mängdsvar (ordningen sköts av mängdrättningen)', () => {
  for (const [id, v, k] of [['4.628', '60', 0], ['4.628', '120', 1], ['4.629', '1', 0], ['4.631', '124,8', 0],
    ['4.631', '124,8°', 0], ['4.632', '2', 0], ['4.633', '20', 0], ['4.633', '20 km', 0], ['4.634', '6,8', 0], ['4.634', '6,8 cm', 0]])
    assert.equal(grade(S(id), v, k), true, id + ' ' + v);
  for (const [id, v, k] of [['4.628', '30', 0], ['4.629', '2', 0], ['4.631', '55,2', 0], ['4.632', '1', 0], ['4.633', '23', 0],
    ['4.633', '10', 0], ['4.634', '14,1', 0]]) assert.equal(grade(S(id), v, k), false, id + ' ' + v);
  assert.equal(S('4.628').svarsstruktur, 'mängd');
});

test('Ma3 exp-tillämpningar: rätt godtas, fel nekas', () => {
  for (const [id, v] of [['2.1309', '5668'], ['2.1309', '5 668 kr'], ['2.1311', '0,5'], ['2.1311', '1/2'], ['2.1312', '20,3'],
    ['2.1313', '0,095'], ['2.1314', '16,2'], ['2.1314', '16,2 %'], ['2.1315', '9,2'], ['2.1316', '19,0'], ['2.1317', '6,2']])
    assert.equal(grade(X(id), v), true, id + ' ' + v);
  for (const [id, v] of [['2.1309', '9000'], ['2.1311', '1'], ['2.1311', '2'], ['2.1312', '15,9'], ['2.1313', '0,1'], ['2.1314', '15'],
    ['2.1315', '6,9'], ['2.1316', '25'], ['2.1317', '5']]) assert.equal(grade(X(id), v), false, id + ' ' + v);
});

/* Omgång 2 samma dag: Ma3 derivatan_och_grafen (3.1288–3.1299) och Ma2 potensekvationer (2.1250–2.1261). */
const DG = (id) => q(MA3, id, 'derivatan_och_grafen'), PE = (id) => q(MA2, id, 'potensekvationer');
test('Omgång 2: derivatan och grafen och potensekvationer', () => {
  for (const [t, v, k] of [[DG('3.1290'), '-1', 0], [DG('3.1291'), '3', 0], [DG('3.1291'), 'x=3', 0], [DG('3.1292'), '2', 0],
    [DG('3.1295'), '1', 0], [DG('3.1295'), '2', 1], [DG('3.1297'), '5', 0], [DG('3.1297'), '5 s', 0], [DG('3.1298'), '1', 0],
    [DG('3.1299'), '-6', 0], [PE('2.1250'), '7', 0], [PE('2.1250'), '7 cm', 0], [PE('2.1251'), '-3', 0], [PE('2.1252'), '2', 0],
    [PE('2.1254'), '5', 0], [PE('2.1255'), '64', 0], [PE('2.1256'), '1,26', 0], [PE('2.1256'), '1,26 m', 0], [PE('2.1257'), '-2', 0],
    [PE('2.1257'), '2', 1], [PE('2.1258'), '4,5', 0], [PE('2.1259'), '1/3', 0], [PE('2.1259'), '-1', 1], [PE('2.1260'), '10,8', 0],
    [PE('2.1261'), '0', 0]]) assert.equal(grade(t, v, k), true, t.id + ' ' + v);
  for (const [t, v, k] of [[DG('3.1290'), '3', 0], [DG('3.1291'), '-6', 0], [DG('3.1292'), '3', 0], [DG('3.1297'), '8', 0],
    [DG('3.1298'), '2', 0], [DG('3.1299'), '6', 0], [PE('2.1250'), '24,5', 0], [PE('2.1251'), '3', 0], [PE('2.1255'), '12', 0],
    [PE('2.1256'), '12,6', 0], [PE('2.1258'), '5', 0], [PE('2.1259'), '0,33', 0], [PE('2.1260'), '5,4', 0], [PE('2.1261'), '1', 0]])
    assert.equal(grade(t, v, k), false, t.id + ' ' + v);
  for (const id of ['3.1288', '3.1289', '3.1293', '3.1294', '3.1296']) assert.equal(DG(id).svarstyp, 'alternativ', id);
});
