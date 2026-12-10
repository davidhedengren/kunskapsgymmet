'use strict';
// Ma2 normalfördelning med digitala verktyg, nivå 2–3 (4.2294–4.2325), påfyllnad 2026-12-10 (omgång 43).
// Andelar i procent, antal, gränser, sannolikheter, ordnade svar och flerval rättas med appens rättning.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 normalfördelning nivå 2-3 2026-12-10');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 nya kort finns', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '4.2294'); assert.equal(nya[31].id, '4.2325');
});

test('andelar godtas med och utan procenttecken, antal, gränser och sannolikheter rättas', () => {
  for (const [id, ratt, fel] of [['4.2294', ['77,45', '77,45 %', '77,5'], '22,55'], ['4.2295', ['10,56', '10,6 %'], '89,44'],
    ['4.2296', ['80', '80,2', '80 kor'], '1120'], ['4.2297', ['4,71', '4,71 m'], '3,69'], ['4.2298', ['47', '47,0 min'], '29'],
    ['4.2303', ['4,78', '4,8 %'], '95,22'], ['4.2304', ['114', '114 flaskor'], '4886'], ['4.2307', ['0,589', '0,59'], '0,411'],
    ['4.2310', ['1,61', '1,6 %'], '98,39'], ['4.2314', ['19332', '19 332', '19 330 kr'], '20000'], ['4.2315', ['182400', '182 400 kr'], '228'],
    ['4.2316', ['0,0513', '0,051'], '0,2266'], ['4.2318', ['13,49', '13,5'], '26,98'], ['4.2319', ['7,74', '7,7'], '96,23'],
    ['4.2320', ['244,5', '244,5 poäng'], '175,5'], ['4.2321', ['13,36', '13,4 %'], '86,64'], ['4.2323', ['110', '110 elever'], '2']]) {
    for (const r of ratt) assert.equal(grade(Q(id), r), true, `${id} ${r}`);
    assert.equal(grade(Q(id), fel), false, `${id} ${fel}`);
  }
});

test('ordnade svar rättas del för del', () => {
  for (const [id, svar, fel] of [['4.2312', ['4,78', '8,08'], ['8,08', '4,78']], ['4.2313', ['72,5', '48,6'], ['48,6', '72,5']],
    ['4.2317', ['6,3', '4,55'], ['93,7', '95,45']], ['4.2322', ['46,8', '23,56'], ['23,56', '46,8']], ['4.2325', ['45', '45'], ['44', '60']]]) {
    svar.forEach((s, i) => assert.equal(grade(Q(id), s, i), true, `${id} ${s}`));
    assert.equal(grade(Q(id), fel[0], 0) && grade(Q(id), fel[1], 1), false, `${id}: fel svar godtas`);
  }
});

test('flerval: rätt alternativ är rättSvar och står inte först', () => {
  const q = Q('4.2324');
  assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar);
  assert.equal(q.alternativ[0].ratt, false);
});
