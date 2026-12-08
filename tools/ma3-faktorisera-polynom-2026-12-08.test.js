'use strict';
// Ma3c faktorisera polynom (1.1304–1.1335), påfyllnad 2026-12-08.
// Faktoriserade svar kräver nerdamer (bara i webbläsaren), så här kontrolleras format och metadata.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 faktorisera_polynom 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 1.1304–1.1335', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '1.1304');
  assert.equal(nya.at(-1).id, '1.1335');
});

test('faktoriserade svar har formatet faktoriserat och en KG-instruktion', () => {
  const fakt = nya.filter((q) => q.svarstyp === 'uttryck');
  assert.equal(fakt.length, 19);
  for (const q of fakt) {
    assert.equal(q.svarFormat, 'faktoriserat', q.id);
    assert.equal(q.kgInstruktion, 'Svara som en produkt.', q.id);
  }
});

test('numeriska svar: rätt godtas, fel nekas', () => {
  const ratt = [['1.1312', '7'], ['1.1313', '5'], ['1.1314', '-6'], ['1.1323', '5'], ['1.1331', '6'], ['1.1335', '-8']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1312', '-7'], ['1.1313', '-5'], ['1.1314', '6'], ['1.1323', '-5'], ['1.1331', '-6'], ['1.1335', '8']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('flera delar: varje nollställe och koefficient rättas', () => {
  const fall = { '1.1311': ['3', '-1'], '1.1321': ['0', '-3', '3'], '1.1324': ['0', '-3'], '1.1329': ['3', '-10'], '1.1333': ['3', '1', '-2'] };
  for (const [id, v] of Object.entries(fall)) {
    v.forEach((x, i) => assert.equal(grade(Q(id), x, i), true, id + ' ' + i));
    assert.equal(grade(Q(id), '17', 0), false, id);
  }
  assert.equal(grade(Q('1.1329'), '-3', 0), false);
  assert.equal(grade(Q('1.1329'), '10', 1), false);
});

test('flerval: ett rätt alternativ som inte står först, kommentarer till fel', () => {
  const alt = nya.filter((x) => x.svarstyp === 'alternativ');
  assert.equal(alt.length, 2);
  for (const q of alt) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
    assert.ok(!q.alternativ[0].ratt, q.id);
  }
});
