'use strict';
// Felrapport Fy1 8.636 (2026-12-10 10:57): en tid i flera enheter, som 2 h 24 min, godtas när svaret är en tid.
// Ma2 4.2070 (tabellen på höjden) och Ma4 3.58 (skuggat område) testas i Uppgiftslabbet.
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
vm.runInNewContext(fs.readFileSync('uppgifter.js', 'utf8'), b);
const q = b.window.BANK.find((x) => x.id === '8.636');
const grade = (t, v) => c.delSvarRatt(v, t.rättSvar, t.svarEnhet, t.tolerans, t, 0, t.svarFormat);

test('8.636: 2,4 h godtas också som timmar och minuter', () => {
  assert.equal(q.rättSvar, 2.4); assert.equal(q.svarEnhet, 'h');
  for (const s of ['2,4', '2,4 h', '144 min', '2h 24min', '2 h 24 min', '2h24min', '2 timmar och 24 minuter', '2 h 24 min.'])
    assert.equal(grade(q, s), true, s);
  for (const s of ['2 h 30 min', '2 h 20 min', '3 h 24 min', '2 min 24 s', '24 min'])
    assert.equal(grade(q, s), false, s);
});

test('tider i flera enheter räknas om till svarets enhet', () => {
  const kort = (r, e) => ({ t: '<p>Hur lång tid tar det?</p>', rättSvar: r, svarEnhet: e, tolerans: 0, svarFormat: 'numeriskt' });
  assert.equal(grade(kort(90, 's'), '1 min 30 s'), true);
  assert.equal(grade(kort(90, 'min'), '1 h 30 min'), true);
  assert.equal(grade(kort(1.25, 'h'), '1 h 15 min'), true);
  assert.equal(grade(kort(90, 's'), '1 min 40 s'), false);
  /* Utan tidsenhet i facit ändras inget. */
  assert.equal(grade({ ...kort(90, 'm'), t: '<p>Hur långt?</p>' }, '1 min 30 s'), false);
});
