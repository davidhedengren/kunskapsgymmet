'use strict';
// Ma2 korrelationskoefficient (4.2262–4.2293), påfyllnad 2026-12-10 (omgång 42).
// r-värden, ordnade svar och flerval rättas med appens rättning.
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
  'fysikVardesiffrorRatt', 'formelTokens', 'formelLatex', 'splitEquation', 'normalizeAnswer', 'forenklatPolynom', 'sammaForenkladePolynom', 'kvadratkompletteratSvarRatt', 'talLika', 'intervallAv', 'sammaIntervall', 'textNyckel', 'olikhetsDelar']) if (!c[n]) ta(n);
for (const k of ['FORMEL_FN', 'MATTEFUNKTIONER', 'SPEGLA']) { const a = html.indexOf(`const ${k}=`); vm.runInContext(html.slice(a, html.indexOf(';', a) + 1), c); }
vm.runInContext('var delSvarDjup=0', c);
const b = { window: {} };
vm.runInNewContext(fs.readFileSync('uppgifterma2.js', 'utf8'), b);
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 korrelation 2026-12-10');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 nya kort finns', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '4.2262'); assert.equal(nya[31].id, '4.2293');
});

test('r godtas med tre eller fyra decimaler och med komma eller punkt, fel tecken underkänns', () => {
  for (const [id, ratt, fel] of [['4.2272', ['-0,992', '−0,9923', '-0.99'], '0,992'], ['4.2276', ['0,968', '0,9677'], '-0,968'],
    ['4.2277', ['0,915', '0,9155', '0,92'], '0,5'], ['4.2282', ['0,420', '0,4202', '0,42'], '-0,42'],
    ['4.2265', ['1'], '25'], ['4.2274', ['0,8', '0.8'], '-0,8']]) {
    for (const r of ratt) assert.equal(grade(Q(id), r), true, `${id} ${r}`);
    assert.equal(grade(Q(id), fel), false, `${id} ${fel}`);
  }
});

test('ordnade svar rättas del för del', () => {
  for (const [id, svar, fel] of [['4.2284', ['0,701', '0,997'], ['0,997', '0,701']], ['4.2288', ['0,997', '-0,934'], ['0,997', '0,934']],
    ['4.2289', ['-0,993', '0,426'], ['0,993', '-0,426']], ['4.2290', ['10', '5'], ['5', '10']], ['4.2291', ['0,350', '0,998'], ['0,998', '0,350']],
    ['4.2292', ['11', '1'], ['1', '11']], ['4.2293', ['6', '0,996'], ['5', '0,960']]]) {
    svar.forEach((s, i) => assert.equal(grade(Q(id), s, i), true, `${id} ${s}`));
    assert.equal(grade(Q(id), fel[0], 0) && grade(Q(id), fel[1], 1), false, `${id}: fel svar godtas`);
  }
});

test('flerval: rätt alternativ är rättSvar och står inte först', () => {
  const fl = nya.filter((q) => q.svarstyp === 'alternativ').map((q) => q.id);
  assert.equal(fl.length, 19);
  for (const id of fl) {
    const q = Q(id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.equal(q.alternativ[0].ratt, false, id);
  }
});
