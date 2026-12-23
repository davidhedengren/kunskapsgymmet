'use strict';
// Ma3c enhetscirkeln (4.859–4.890), påfyllnad 2026-12-08.
// Talsvar, svar med enhet, exakta svar med rötter och ordnade svar.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 enhetscirkeln 2026-12-08');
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


test('rätta talsvar godtas', () => {
  const ratt = [['4.860', '0,6'], ['4.861', '3'], ['4.862', '2'], ['4.863', '1'], ['4.864', '-1'], ['4.865', '20'], ['4.865', '20°'],
    ['4.866', '60'], ['4.869', '180'], ['4.870', '1'], ['4.874', '-0,8'], ['4.875', '126,9'], ['4.875', '126,87'], ['4.878', '-1'],
    ['4.879', '8,66'], ['4.879', '8,7'], ['4.879', '8,7 m'], ['4.880', '0'], ['4.881', '0,25'], ['4.881', '1/4'], ['4.882', '-0,75'],
    ['4.884', '0,6'], ['4.887', '0,4'], ['4.887', '2/5'], ['4.888', '4']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
});

test('fel talsvar underkänns', () => {
  const fel = [['4.860', '0,8'], ['4.861', '2'], ['4.862', '3'], ['4.863', '0'], ['4.864', '1'], ['4.865', '160'], ['4.866', '30'],
    ['4.869', '90'], ['4.870', '0'], ['4.874', '0,8'], ['4.875', '53,1'], ['4.878', '1'], ['4.879', '5'], ['4.880', '-1'],
    ['4.881', '0,5'], ['4.882', '0,75'], ['4.884', '-0,6'], ['4.887', '-0,4'], ['4.888', '2']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('uttryckssvar med rötter', () => {
  for (const [id, v, ok] of [['4.871', '-sqrt(3)/2', true], ['4.871', 'sqrt(3)/2', false], ['4.885', 'sqrt(3)', true], ['4.885', '3', false],
    ['4.889', '3sqrt(3)/2', true], ['4.889', '3*sqrt(3)/2', true], ['4.889', 'sqrt(3)/2', false]])
    assert.equal(grade(Q(id), v), ok, `${id} ${v}`);
});

test('ordnade svar', () => {
  for (const [id, v] of [['4.872', [240, 300]], ['4.873', [135, 225]], ['4.876', [0.42, -0.42]], ['4.883', [120, 240]], ['4.886', [70, 110]], ['4.890', [60, 240]]]) {
    assert.equal(grade(Q(id), String(v[0]).replace('.', ','), 0), true, id); assert.equal(grade(Q(id), String(v[1]).replace('.', ','), 1), true, id);
    assert.equal(grade(Q(id), String(v[1]).replace('.', ','), 0), false, id);
  }
});

test('32 nya kort', () => assert.equal(nya.length, 32));
