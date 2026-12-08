'use strict';
// Ma3c förkorta rationella uttryck (1.1368–1.1399), påfyllnad 2026-12-08.
// Förkortade uttryck kräver nerdamer (bara i webbläsaren), så här kontrolleras format, struktur och talsvar.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 forkorta_rationella 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const Q08 = b.window.BANKMATO1.find((x) => x.id === '1.08');
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 1.1368–1.1399', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '1.1368');
  assert.equal(nya.at(-1).id, '1.1399');
});

test('förkortade uttryck har formatet förkortat_uttryck', () => {
  const ut = nya.filter((q) => q.svarstyp === 'uttryck');
  assert.equal(ut.length, 17);
  for (const q of ut) {
    assert.equal(q.svarFormat, 'förkortat_uttryck', q.id);
    assert.ok(typeof q.rättSvar === 'string' && !/\\/.test(q.rättSvar), q.id);
  }
});

test('uttryck med villkor har samma struktur som 1.08', () => {
  for (const id of ['1.1385', '1.1391']) {
    const q = Q(id);
    assert.equal(q.svarstyp, Q08.svarstyp, id);
    assert.equal(q.svarsstruktur, Q08.svarsstruktur, id);
    assert.equal(q.svarFormat[0], 'förkortat_uttryck', id);
    assert.deepEqual(q.svarFormat[1], Q08.svarFormat[1], id);
    assert.deepEqual(q.svarEtiketter, Q08.svarEtiketter, id);
    assert.ok(Array.isArray(q.rättSvar[1]) && q.rättSvar[1].length === 2, id);
  }
});

test('talsvar: rätt godtas, fel nekas', () => {
  const ratt = [['1.1373', '-3'], ['1.1375', '20'], ['1.1383', '-2'], ['1.1386', '2'], ['1.1389', '5']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1373', '3'], ['1.1375', '6'], ['1.1383', '2'], ['1.1386', '-2'], ['1.1389', '-5']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade och omordnade delsvar', () => {
  assert.equal(grade(Q('1.1395'), '1', 0), true);
  assert.equal(grade(Q('1.1395'), '-6', 1), true);
  assert.equal(grade(Q('1.1395'), '6', 1), false);
  assert.equal(grade(Q('1.1399'), '3', 0), true);
  assert.equal(grade(Q('1.1399'), '5/6', 1), true);
  assert.equal(grade(Q('1.1399'), '0,83', 1), true);
  assert.equal(grade(Q('1.1399'), '0,4', 1), false);
  for (const id of ['1.1377', '1.1397']) {
    const q = Q(id);
    assert.equal(q.svarsstruktur, 'mängd', id);
    q.rättSvar.forEach((v, i) => assert.equal(grade(q, String(v), i), true, id + ' ' + v));
  }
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
