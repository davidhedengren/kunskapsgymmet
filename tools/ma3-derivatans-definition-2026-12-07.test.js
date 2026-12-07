'use strict';
/* Ma3c derivatans definition, påfyllnad 2026-12-07 (Uppgiftslabbet agent/MA3_DERIVATANS_DEFINITION_2026-12-07.md):
   rätta svar godtas med och utan enhet, uttryck i h och x i annan ordning, flerval; fel nekas. */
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 derivatans_definition 2026-12-07');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};
/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i x och h. */
c.algebraisktLika = (a, b) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/(\d)([a-z(])/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/\^/g, '**');
  try {
    const f = (s) => Function('x', 'h', 'return ' + js(s));
    return [0.3, 1.7, -2.2].every((v) => Math.abs(f(a)(v, v) - f(b)(v, v)) < 1e-9);
  } catch { return false; }
};

test('32 kort 2.1346–2.1377', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '2.1346');
  assert.equal(nya.at(-1).id, '2.1377');
});

test('talsvar: rätt godtas, fel nekas', () => {
  const ratt = [['2.1346', '4'], ['2.1347', '6,2'], ['2.1349', '-2'], ['2.1351', '6'], ['2.1352', '0'], ['2.1353', '3'], ['2.1357', '4'],
    ['2.1358', '2'], ['2.1359', '-6'], ['2.1361', '6'], ['2.1362', '-4'], ['2.1363', '8'], ['2.1365', '20'], ['2.1366', '12'], ['2.1367', '2'],
    ['2.1368', '5'], ['2.1368', 'a=5'], ['2.1371', '11'], ['2.1372', '18,85'], ['2.1372', '6π'], ['2.1372', '6pi'], ['2.1373', '5'], ['2.1374', '-2'], ['2.1376', '3'], ['2.1377', '0,01']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1346', '8'], ['2.1347', '0,62'], ['2.1349', '2'], ['2.1351', '9'], ['2.1352', '4'], ['2.1353', '35'], ['2.1357', '8'],
    ['2.1358', '-2'], ['2.1359', '6'], ['2.1361', '8'], ['2.1362', '4'], ['2.1363', '1,6'], ['2.1365', '150'], ['2.1366', '18'], ['2.1367', '-2'],
    ['2.1368', '10'], ['2.1371', '12'], ['2.1372', '9,42'], ['2.1373', '10'], ['2.1374', '2'], ['2.1376', '7'], ['2.1377', '3,01']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('uttryck godtas i annan ordning, fel nekas', () => {
  const ratt = [['2.1350', 'h^2+4h+4'], ['2.1364', 'h+2'], ['2.1370', '-6+2x'], ['2.1375', '3x^2']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1350', '4+h^2'], ['2.1364', '2'], ['2.1370', '2x'], ['2.1375', '3x']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('flerval har ett rätt alternativ och kommentarer', () => {
  for (const q of nya.filter((x) => x.svarstyp === 'alternativ')) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
  }
});
