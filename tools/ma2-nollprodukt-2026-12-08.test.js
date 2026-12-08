'use strict';
// Ma2 nollproduktmetoden (2.1326–2.1357), påfyllnad 2026-12-08.
// Talsvar med och utan enhet, lösningsmängder (även bråk) och ett ordnat svar.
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
vm.runInNewContext(fs.readFileSync('uppgifterma2.js', 'utf8'), b);
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 nollproduktmetoden 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i x (med e^(...) som exp). */
c.algebraisktLika = (a, b) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/e\^\(([^)]*)\)/g, 'E($1)')
    .replace(/(\d)([a-zA-Z(])/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/\^/g, '**').replace(/sqrt/g, 'Math.sqrt');
  try {
    const f = (s) => Function('x', 'E', 'return ' + js(s));
    return [0.3, 1.7, -2.2].every((v) => Math.abs(f(a)(v, Math.exp) - f(b)(v, Math.exp)) < 1e-9);
  } catch { return false; }
};


test('talsvar: rätta godtas och fel underkänns', () => {
  const ratt = [['2.1329', '-3'], ['2.1332', '3'], ['2.1332', '3 s'], ['2.1343', '10'], ['2.1343', '10 m'], ['2.1344', '7'],
    ['2.1344', '7 m'], ['2.1346', '6'], ['2.1350', '-2'], ['2.1357', '2']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1329', '3'], ['2.1332', '0'], ['2.1343', '0'], ['2.1344', '0'], ['2.1344', '5'], ['2.1346', '3'], ['2.1350', '2'],
    ['2.1357', '3']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('lösningsmängder: varje lösning godtas i sitt fält, även som bråk', () => {
  for (const q of nya.filter((x) => x.svarsstruktur === 'mängd')) {
    q.rättSvar.forEach((v, i) => {
      assert.equal(grade(q, String(v).replace('.', ','), i), true, `${q.id} ${v}`);
      assert.equal(grade(q, String(v + 1).replace('.', ','), i), false, `${q.id} ${v + 1}`);
    });
  }
  assert.equal(grade(Q('2.1352'), '1/2', 0), true);
  assert.equal(grade(Q('2.1334'), '3/2', 0), true);
  assert.equal(grade(Q('2.1334'), '-5/2', 1), true);
});

test('ordnat svar: k och den andra lösningen', () => {
  const q = Q('2.1351');
  assert.equal(grade(q, '6', 0), true); assert.equal(grade(q, '0', 1), true); assert.equal(grade(q, '-6', 1), false);
});

test('32 nya kort', () => assert.equal(nya.length, 32));
