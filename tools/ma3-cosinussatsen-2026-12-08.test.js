'use strict';
// Ma3c cosinussatsen (4.827–4.858), påfyllnad 2026-12-08.
// Talsvar, vinklar i grader, svar med enhet och mängdsvar.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 cosinussatsen 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('rätta svar godtas', () => {
  const ratt = [['4.827', '6,9'], ['4.827', '6,9 cm'], ['4.829', '7'], ['4.830', '120'], ['4.830', '120°'], ['4.831', '0,125'], ['4.831', '1/8'],
    ['4.832', '3,4'], ['4.833', '10,0'], ['4.833', '9,98'], ['4.835', '7,3'], ['4.836', '7,4'], ['4.837', '104,5'], ['4.838', '50,5'],
    ['4.839', '8,3'], ['4.840', '48,2'], ['4.841', '18,8'], ['4.842', '41,0'], ['4.843', '2,4'], ['4.844', '106,3'], ['4.845', '63,4'],
    ['4.847', '49,2'], ['4.848', '92,1'], ['4.849', '12,2'], ['4.850', '8'], ['4.851', '45,2'], ['4.852', '24,2'], ['4.853', '14,6'],
    ['4.854', '44,3'], ['4.856', '9,17'], ['4.857', '1,5'], ['4.857', '1,5 h'], ['4.858', '6,08']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
});

test('fel svar underkänns', () => {
  const fel = [['4.827', '47,6'], ['4.829', '49'], ['4.830', '60'], ['4.831', '-0,125'], ['4.832', '11,5'], ['4.833', '5,5'], ['4.835', '53,8'],
    ['4.836', '9,5'], ['4.837', '75,5'], ['4.838', '39,5'], ['4.839', '15,5'], ['4.840', '72,0'], ['4.841', '12,0'], ['4.842', '139,0'],
    ['4.843', '9,4'], ['4.844', '73,7'], ['4.845', '26,6'], ['4.847', '22,2'], ['4.848', '87,9'], ['4.849', '7,9'], ['4.850', '-3'],
    ['4.851', '134,8'], ['4.852', '48,5'], ['4.853', '7,3'], ['4.854', '85,7'], ['4.856', '84'], ['4.857', '2,1'], ['4.858', '37']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('mängdsvar med två trianglar', () => {
  for (const [v, i, ok] of [['10,84', 0, true], ['2,95', 1, true], ['6,89', 0, false], ['3,94', 1, false]])
    assert.equal(grade(Q('4.855'), v, i), ok, `4.855 ${v} ${i}`);
});

test('32 nya kort', () => assert.equal(nya.length, 32));
