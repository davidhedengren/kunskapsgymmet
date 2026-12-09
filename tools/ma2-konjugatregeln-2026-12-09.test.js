'use strict';
// Ma2 konjugatregeln (1.1273–1.1304), påfyllnad 2026-12-09 (omgång 17).
// Utvecklade uttryck (förenklat polynom), faktoriseringar (formatet kontrolleras; rättningen kräver nerdamer), talsvar, två lösningar, ordnade svar och flerval.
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
  'fysikVardesiffrorRatt', 'formelTokens', 'formelLatex', 'splitEquation', 'normalizeAnswer', 'forenklatPolynom', 'sammaForenkladePolynom', 'kvadratkompletteratSvarRatt', 'talLika', 'intervallAv', 'sammaIntervall', 'textNyckel', 'olikhetsDelar']) if (!c[n]) ta(n);
for (const k of ['FORMEL_FN', 'MATTEFUNKTIONER', 'SPEGLA']) { const a = html.indexOf(`const ${k}=`); vm.runInContext(html.slice(a, html.indexOf(';', a) + 1), c); }
vm.runInContext('var delSvarDjup=0', c);
const b = { window: {} };
vm.runInNewContext(fs.readFileSync('uppgifterma2.js', 'utf8'), b);
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 konjugatregeln 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};
/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i x, y, a, b och t. */
c.algebraisktLika = (u, v) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/(\d)([a-z(])/g, '$1*$2').replace(/\)\(/g, ')*(')
    .replace(/\)([a-z])/g, ')*$1').replace(/([xyabt])\(/g, '$1*(').replace(/\^\((-?[\d./]+)\)/g, '**($1)').replace(/\^(-?[\d.]+)/g, '**($1)');
  try {
    const f = (s) => Function('x', 'y', 'a', 'b', 't', 'return ' + js(s));
    return [[1.3, 0.7, 2.1, 1.6, 0.4], [2.4, 1.9, 0.8, 3.2, 5.5]].every((p) => Math.abs(f(u)(...p) - f(v)(...p)) < 1e-9 * Math.max(1, Math.abs(f(v)(...p))));
  } catch { return false; }
};

test('utvecklade uttryck: rätt godtas, vanliga fel underkänns', () => {
  const ratt = [['1.1273', 'x^2-64'], ['1.1274', '9a^2-1'], ['1.1275', '36-t^2'], ['1.1275', '-t^2+36'], ['1.1283', 'a^2-9'],
    ['1.1285', 'x^6-4'], ['1.1292', 'a^2'], ['1.1295', '24x'], ['1.1301', 'a^8-256']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1273', 'x^2+64'], ['1.1273', 'x^2-16'], ['1.1274', '3a^2-1'], ['1.1275', 't^2-36'], ['1.1283', 'a^2+9'],
    ['1.1285', 'x^9-4'], ['1.1292', 'a^2+2b^2'], ['1.1295', '12x'], ['1.1301', 'a^8-16']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

/* Faktoriserade svar kräver nerdamer (bara i webbläsaren), så här kontrolleras format och att facit är en produkt. */
test('faktoriseringar har formatet faktoriserat', () => {
  for (const id of ['1.1276', '1.1277', '1.1284', '1.1287', '1.1300']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'uttryck', id);
    assert.equal(q.svarFormat, 'faktoriserat', id);
    assert.match(q.rättSvar, /^\d*\(.*\)\(.*\)$/, id);
  }
});

test('talsvar, två lösningar och ordnade svar', () => {
  const ratt = [['1.1278', '1599'], ['1.1278', '1 599'], ['1.1279', '399'], ['1.1282', '144'], ['1.1286', '-25'], ['1.1289', '99,96'],
    ['1.1290', '5000'], ['1.1294', '4000'], ['1.1297', '5'], ['1.1299', '10'], ['1.1299', '10 m²'], ['1.1302', '14'], ['1.1304', '2026']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1278', '1601'], ['1.1279', '401'], ['1.1282', '24'], ['1.1286', '25'], ['1.1289', '99,6'], ['1.1290', '2500'],
    ['1.1294', '2'], ['1.1297', '17'], ['1.1299', '9,25'], ['1.1302', '15'], ['1.1304', '2025']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  for (const [id, [a, b2]] of Object.entries({ '1.1280': [-10, 10], '1.1288': [-4.5, 4.5], '1.1291': [-8, 8], '1.1296': [3, -1] })) {
    assert.equal(grade(Q(id), String(a).replace('.', ','), 0), true, id);
    assert.equal(grade(Q(id), String(b2).replace('.', ','), 1), true, id);
  }
  for (const [id, [a, b2]] of Object.entries({ '1.1298': [22, 23], '1.1303': [49, 51] })) {
    assert.equal(grade(Q(id), String(a), 0), true, id); assert.equal(grade(Q(id), String(b2), 1), true, id);
    assert.equal(grade(Q(id), String(b2), 0), false, id + ' byter plats');
  }
});

test('flerval', () => {
  for (const id of ['1.1281', '1.1293']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), id);
  }
});

test('32 nya kort', () => assert.equal(nya.length, 32));
