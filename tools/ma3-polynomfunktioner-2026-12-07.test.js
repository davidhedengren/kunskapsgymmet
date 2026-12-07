'use strict';
/* Ma3c polynomfunktioner, påfyllnad 2026-12-07 (Uppgiftslabbet agent/MA3_POLYNOMFUNKTIONER_2026-12-07.md):
   rätta svar godtas med och utan enhet, funktionsuttryck i faktorform och utvecklade, ordnade svar per del; fel nekas. */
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
/* Algebramotorn (nerdamer) laddas från nätet i appen. Här ersätts algebraisktLika av en numerisk jämförelse i
   flera punkter, som avgör samma sak för polynom: är uttrycken lika för alla x? */
const tillJs = (s) => String(s).replace(/^\s*[a-z]\(x\)\s*=/i, '').replace(/,/g, '.').replace(/\s/g, '')
  .replace(/(x|\d+(?:\.\d+)?|\([^()]*\))\^(\d+)/g, 'Math.pow($1,$2)')
  .replace(/(\d|\))(?=[xM(])/g, '$1*').replace(/x(?=[xM(\d])/g, 'x*');
vm.runInContext("var delSvarDjup=0", c);
c.algebraisktLika = (a, b2) => {
  try {
    const f = new Function('x', 'return ' + tillJs(a)), g = new Function('x', 'return ' + tillJs(b2));
    return [-2.5, -1, 0.3, 1.7, 3, 4.2].every((x) => Math.abs(f(x) - g(x)) < 1e-9);
  } catch (_) { return false; }
};
const b = { window: {} };
vm.runInNewContext(fs.readFileSync('uppgiftermato1.js', 'utf8'), b);
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 polynomfunktioner 2026-12-07');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 1.1145–1.1176', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '1.1145');
  assert.equal(nya.at(-1).id, '1.1176');
});

test('rätta svar godtas, fel nekas', () => {
  const ratt = [['1.1145', '5'], ['1.1146', '3'], ['1.1146', 'x=3'], ['1.1148', '2'], ['1.1148', '2 m'], ['1.1151', '-2'],
    ['1.1151', 'b=-2'], ['1.1154', '-2'], ['1.1156', '100'], ['1.1157', '3,8'], ['1.1157', '3,8 m'], ['1.1159', '200'],
    ['1.1159', '200 m²'], ['1.1161', '19'], ['1.1162', '3'], ['1.1163', '4'], ['1.1164', '-3'], ['1.1165', '30'], ['1.1165', '30 kr'],
    ['1.1169', '75'], ['1.1170', '4'], ['1.1172', '0,4'], ['1.1172', '0,4 s'], ['1.1174', '4,5'],
    ['1.1158', '-(x+1)(x-5)'], ['1.1158', '-x^2+4x+5'], ['1.1168', '0,5(x+2)(x-1)(x-4)'], ['1.1171', '-2(x+1)(x-5)'],
    ['1.1171', '-2x^2+8x+10'], ['1.1173', '0,5(x+1)^2(x-3)']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1145', '2'], ['1.1146', '-4'], ['1.1148', '7'], ['1.1151', '2'], ['1.1154', '3'], ['1.1157', '6'], ['1.1159', '10'],
    ['1.1161', '-13'], ['1.1162', '2'], ['1.1164', '3'], ['1.1165', '10'], ['1.1169', '5'], ['1.1172', '0,2'], ['1.1174', '1,5'],
    ['1.1158', '(x+1)(x-5)'], ['1.1168', '(x+2)(x-1)(x-4)'], ['1.1171', '2(x+1)(x-5)'], ['1.1173', '0,5(x-1)^2(x+3)']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade svar rättas per del', () => {
  for (const [id, svar] of [['1.1152', ['0', '-4']], ['1.1160', ['-1', '-12']], ['1.1175', ['-3', '-10']], ['1.1176', ['-2', '12', '-10']]]) {
    svar.forEach((v, i) => assert.equal(grade(Q(id), v, i), true, id + ' ' + i));
    assert.equal(grade(Q(id), svar[1], 0), false, id);
  }
});
