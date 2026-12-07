'use strict';
/* Ma3c tangent och sekant, påfyllnad 2026-12-07 (Uppgiftslabbet agent/MA3_TANGENT_SEKANT_2026-12-07.md):
   rätta svar godtas med och utan enhet, uttrycket 2 + h i olika former, ordnade svar och flerval; fel nekas. */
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 tangent_sekant 2026-12-07');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};
/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt. */
c.algebraisktLika = (a, b) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/(\d)([a-z(])/g, '$1*$2').replace(/\^/g, '**');
  try { return [0.3, 1.7, -2.2].every((h) => Math.abs(Function('h', 'return ' + js(a))(h) - Function('h', 'return ' + js(b))(h)) < 1e-9); } catch { return false; }
};

test('32 kort 1.1208–1.1239', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '1.1208');
  assert.equal(nya.at(-1).id, '1.1239');
});

test('enkla svar: rätt godtas med och utan enhet, fel nekas', () => {
  const ratt = [['1.1208', '2'], ['1.1209', '2'], ['1.1209', '2 cm/dygn'], ['1.1213', '0,28'], ['1.1215', '-3'], ['1.1218', '-15'],
    ['1.1222', '6,1'], ['1.1224', '0'], ['1.1225', '250'], ['1.1226', '3'], ['1.1226', 'a=3'], ['1.1227', '-2'], ['1.1230', '0,25'],
    ['1.1231', '19,6'], ['1.1231', '19,6 m/s'], ['1.1233', '2'], ['1.1234', '16 m/s'], ['1.1238', '24'], ['1.1239', '0,303']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1208', '0,5'], ['1.1213', '3,6'], ['1.1215', '3'], ['1.1218', '15'], ['1.1222', '6,0'],['1.1226', '5'], ['1.1227', '2'],
    ['1.1231', '9,8'], ['1.1233', '1'], ['1.1234', '14'], ['1.1238', '40'], ['1.1239', '0,33']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('uttryck och ordnade svar', () => {
  assert.equal(grade(Q('1.1229'), '2+h'), true);
  assert.equal(grade(Q('1.1229'), 'h+2'), true);
  assert.equal(grade(Q('1.1229'), '2h+h^2'), false);
  assert.equal(grade(Q('1.1237'), '3', 0), true);
  assert.equal(grade(Q('1.1237'), '6', 1), true);
  assert.equal(grade(Q('1.1237'), '6', 0), false);
});

test('flerval har ett rätt alternativ med kommentarer på de fel', () => {
  for (const q of nya.filter((x) => x.svarstyp === 'alternativ')) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
  }
});
