'use strict';
/* Ma3c algebra med polynom, påfyllnad 2026-12-07 (Uppgiftslabbet agent/MA3_ALGEBRA_POLYNOM_2026-12-07.md):
   rätta svar godtas med och utan enhet, polynomuttryck i olika ordning, ordnade svar och flerval; fel nekas. */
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 algebra_polynom 2026-12-07');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};
/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i x och n. */
c.algebraisktLika = (a, b) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/(\d)([a-z(])/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/\^/g, '**');
  try {
    const f = (s) => Function('x', 'n', 'return ' + js(s));
    return [0.3, 1.7, -2.2].every((v) => Math.abs(f(a)(v, v) - f(b)(v, v)) < 1e-9);
  } catch { return false; }
};

test('32 kort 1.1240–1.1271', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '1.1240');
  assert.equal(nya.at(-1).id, '1.1271');
});

test('talsvar: rätt godtas, fel nekas', () => {
  const ratt = [['1.1240', '3'], ['1.1241', '-8'], ['1.1243', '-2'], ['1.1247', '165'], ['1.1247', '165 kr'], ['1.1248', '7'], ['1.1249', '5'],
    ['1.1254', '1'], ['1.1254', 'a=1'], ['1.1259', '5'], ['1.1261', '25'], ['1.1262', '100'], ['1.1263', '5'], ['1.1268', '6'], ['1.1270', '8'], ['1.1271', '3']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1240', '4'], ['1.1241', '8'], ['1.1243', '22'], ['1.1247', '57'], ['1.1248', '10'], ['1.1249', '6'], ['1.1254', '3'],
    ['1.1259', '3'], ['1.1261', '0'], ['1.1262', '500'], ['1.1263', '-5'], ['1.1268', '24'], ['1.1270', '14'], ['1.1271', '-8']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('uttryck godtas i annan ordning, fel nekas', () => {
  const ratt = [['1.1244', '7x+2x^2'], ['1.1245', 'x^2+5x'], ['1.1250', '36+12x+x^2'], ['1.1251', '4x^2-9'], ['1.1252', '1+2x'],
    ['1.1255', 'x^3+3x^2+2x'], ['1.1257', '2x^2+x-1'], ['1.1258', '6x-4'], ['1.1264', '9+6x'], ['1.1265', '-n'], ['1.1266', '4x-2'],
    ['1.1269', '900x-120x^2+4x^3']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1244', '2x^2-3x'], ['1.1250', 'x^2+36'], ['1.1251', '4x^2+9'], ['1.1252', '2x-1'], ['1.1264', '9'], ['1.1265', 'n'],
    ['1.1269', '4x^3+900x']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade svar och flerval', () => {
  assert.equal(grade(Q('1.1260'), '3', 0), true);
  assert.equal(grade(Q('1.1260'), '8', 1), true);
  assert.equal(grade(Q('1.1260'), '2', 1), false);
  assert.equal(grade(Q('1.1267'), '-3', 0), true);
  assert.equal(grade(Q('1.1267'), '2', 1), true);
  assert.equal(grade(Q('1.1267'), '3', 0), false);
  for (const q of nya.filter((x) => x.svarstyp === 'alternativ')) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
  }
});
