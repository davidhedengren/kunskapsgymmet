'use strict';
// Ma3c gränsvärde (1.1560–1.1591), andra påfyllnaden 2026-12-10 (omgång 45).
// Talsvar och svar i flera delar rättas med appens rättning; flerval kontrolleras.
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
vm.runInNewContext(fs.readFileSync('uppgiftermato1.js', 'utf8'), b);
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 gransvarde 2 2026-12-10');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};
/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i några punkter. */
c.algebraisktLika = (u, v) => {
  const js = (s) => String(c.normalizeMathInput(s)).replace(/\s/g, '').replace(/[·⋅×]/g, '*').replace(/,/g, '.').replace(/(\d)(x|\()/g, '$1*$2').replace(/\^/g, '**');
  try {
    const f = (s) => Function('x', 'return ' + js(s));
    return [0.7, 2.3, -1.9].every((x) => Math.abs(f(u)(x) - f(v)(x)) < 1e-9);
  } catch { return false; }
};

test('32 nya kort finns', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '1.1560'); assert.equal(nya[31].id, '1.1591');
});

test('talsvar rättas, även med enhet och decimalkomma', () => {
  const ratt = [['1.1560', '14'], ['1.1561', '1,25'], ['1.1561', '5/4'], ['1.1562', '1,5'], ['1.1563', '0,5'], ['1.1564', '-12'],
    ['1.1565', '-18'], ['1.1565', '-18 °C'], ['1.1567', '13'], ['1.1568', '24'], ['1.1569', '18'], ['1.1570', '48 kr'],
    ['1.1571', '30'], ['1.1572', '-10'], ['1.1573', '-14'], ['1.1574', '-20'], ['1.1575', '22'], ['1.1576', '-0,4'],
    ['1.1576', '-2/5'], ['1.1577', '95'], ['1.1578', '-0,5'], ['1.1579', '5,5'], ['1.1580', '1,10'], ['1.1580', '1,1'],
    ['1.1581', '60'], ['1.1582', '4,5'], ['1.1583', '-0,25'], ['1.1583', '-1/4'], ['1.1584', '39'], ['1.1585', '0,8'],
    ['1.1586', '0,1'], ['1.1586', '1/10'], ['1.1588', '6,5'], ['1.1591', '32']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1560', '10'], ['1.1561', '-1'], ['1.1562', '3'], ['1.1563', '3'], ['1.1564', '4'], ['1.1565', '20'],
    ['1.1567', '0'], ['1.1568', '9'], ['1.1569', '36'], ['1.1570', '600'], ['1.1572', '10'], ['1.1573', '-48'],
    ['1.1574', '20'], ['1.1575', '11'], ['1.1576', '0,4'], ['1.1577', '8'], ['1.1578', '3,5'], ['1.1579', '24'],
    ['1.1581', '45'], ['1.1582', '27'], ['1.1583', '0,25'], ['1.1584', '40'], ['1.1585', '4'], ['1.1588', '13'],
    ['1.1591', '8']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('svar i flera delar och flerval', () => {
  for (const [id, r, fel] of [['1.1587', [-3, -5], [3, 5]], ['1.1589', [2400, 40], [3200, 70]], ['1.1590', [0, 6], [3, 2]]]) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v), i), true, id + ' ' + v));
    fel.forEach((v, i) => assert.equal(grade(Q(id), String(v), i), false, id + ' fel ' + v));
  }
  const q = Q('1.1566');
  assert.equal(q.svarstyp, 'alternativ');
  assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar);
  assert.equal(q.alternativ[0].ratt, false);
});
