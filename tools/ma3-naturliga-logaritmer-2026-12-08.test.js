'use strict';
// Ma3c naturliga logaritmer (2.1506–2.1537), påfyllnad 2026-12-08.
// Uttryckssvar kräver nerdamer (bara i webbläsaren), så här kontrolleras format och talsvar.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 naturliga_logaritmer 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 2.1506–2.1537', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '2.1506');
  assert.equal(nya.at(-1).id, '2.1537');
});

test('uttryckssvar har formatet uttryck och inga LaTeX-tecken', () => {
  for (const q of nya.filter((x) => x.svarstyp === 'uttryck')) {
    assert.equal(q.svarFormat, 'uttryck', q.id);
    assert.ok(!q.rättSvar.includes(String.fromCharCode(92)), q.id);
  }
});

test('talsvar: rätt godtas med och utan enhet, fel nekas', () => {
  const ratt = [['2.1506', '1,6'], ['2.1507', '7'], ['2.1509', '1'], ['2.1511', '4'], ['2.1515', '2,079'], ['2.1517', '9'],
    ['2.1518', '5,5'], ['2.1518', '5,5 h'], ['2.1521', '17,3'], ['2.1521', '17,3 år'], ['2.1522', '2'], ['2.1524', '5'], ['2.1525', '7'],
    ['2.1526', '1'], ['2.1529', '8,0'], ['2.1529', '8 dygn'], ['2.1530', '18,3'], ['2.1531', '13,7'], ['2.1532', '2,8'], ['2.1533', '2'],
    ['2.1536', '8'], ['2.1537', '4']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1506', '2,5'], ['2.1507', '12'], ['2.1509', '0'], ['2.1511', '9'], ['2.1515', '1,386'], ['2.1517', '6'],
    ['2.1518', '4'], ['2.1521', '25'], ['2.1522', '4'], ['2.1524', '16'], ['2.1525', '-7'], ['2.1526', '0,5'], ['2.1529', '11,5'],
    ['2.1530', '13'], ['2.1531', '16,7'], ['2.1532', '4,2'], ['2.1533', '3'], ['2.1536', '40'], ['2.1537', '-9']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('flerval: ett rätt alternativ som inte står först, kommentarer till fel', () => {
  const alt = nya.filter((x) => x.svarstyp === 'alternativ');
  assert.equal(alt.length, 4);
  for (const q of alt) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(!q.alternativ[0].ratt, q.id);
    for (const a of q.alternativ) if (!a.ratt) assert.ok(a.kommentar, q.id);
  }
});
