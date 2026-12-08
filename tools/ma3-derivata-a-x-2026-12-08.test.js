'use strict';
// Ma3c derivatan av a^x (2.1410–2.1441), påfyllnad 2026-12-08.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 derivata_a_x 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 2.1410–2.1441', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '2.1410');
  assert.equal(nya.at(-1).id, '2.1441');
});

test('uttryckssvar har formatet uttryck och inga LaTeX-tecken', () => {
  const ut = nya.filter((q) => q.svarstyp === 'uttryck');
  assert.equal(ut.length, 15);
  for (const q of ut) {
    assert.equal(q.svarFormat, 'uttryck', q.id);
    assert.ok(typeof q.rättSvar === 'string' && !/\\/.test(q.rättSvar), q.id);
  }
});

test('talsvar: rätt godtas med och utan enhet, fel nekas', () => {
  const ratt = [['2.1415', '2'], ['2.1417', '5,55'], ['2.1419', '139'], ['2.1419', '139 bakterier per timme'], ['2.1424', '5770'],
    ['2.1425', '10,0'], ['2.1425', '10 %'], ['2.1433', '0,53'], ['2.1434', '0,55'], ['2.1434', '0,55 h'], ['2.1435', '0'],
    ['2.1436', '-0,0866'], ['2.1438', '1,44'], ['2.1439', '1,18'], ['2.1440', '0,79']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1415', '0,69'], ['2.1417', '24'], ['2.1419', '200'], ['2.1424', '6500'], ['2.1425', '9,5'], ['2.1433', '1,44'],
    ['2.1434', '1,82'], ['2.1435', '1'], ['2.1436', '0,0866'], ['2.1438', '0,69'], ['2.1439', '3,64'], ['2.1440', '14,1']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('C och a i 2.1437 rättas var för sig', () => {
  assert.equal(grade(Q('2.1437'), '5', 0), true);
  assert.equal(grade(Q('2.1437'), '3', 1), true);
  assert.equal(grade(Q('2.1437'), '3', 0), false);
});

test('flerval: ett rätt alternativ som inte står först, kommentarer till fel', () => {
  const alt = nya.filter((x) => x.svarstyp === 'alternativ');
  assert.equal(alt.length, 4);
  for (const q of alt) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
    assert.ok(!q.alternativ[0].ratt, q.id);
  }
});
