'use strict';
// Ma3c kontinuitet (1.1592–1.1623), andra påfyllnaden 2026-12-10 (omgång 46).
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 kontinuitet 2 2026-12-10');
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
  assert.equal(nya[0].id, '1.1592'); assert.equal(nya[31].id, '1.1623');
});

test('talsvar rättas, även med enhet och decimalkomma', () => {
  const ratt = [['1.1592', '-3'], ['1.1594', '20'], ['1.1594', '20 kr'], ['1.1595', '11'], ['1.1596', '16'], ['1.1597', '-7'],
    ['1.1598', '0,5'], ['1.1598', '1/2'], ['1.1600', '-5'], ['1.1601', '150 kr'], ['1.1602', '2,5'], ['1.1603', '8'],
    ['1.1604', '10'], ['1.1605', '-9'], ['1.1606', '200'], ['1.1608', '5/6'], ['1.1608', '0,83'], ['1.1609', '45'],
    ['1.1611', '-1,5'], ['1.1612', '3/8'], ['1.1612', '0,375'], ['1.1613', '13'], ['1.1616', '-18'], ['1.1617', '1,21'],
    ['1.1617', '1,213'], ['1.1623', '1,5']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1592', '0'], ['1.1594', '40'], ['1.1595', '2'], ['1.1596', '8'], ['1.1597', '7'], ['1.1598', '4'],
    ['1.1600', '5'], ['1.1601', '450'], ['1.1602', '5'], ['1.1603', '6'], ['1.1604', '3'], ['1.1605', '9'],
    ['1.1606', '800'], ['1.1608', '0,5'], ['1.1609', '35'], ['1.1611', '3'], ['1.1612', '3'], ['1.1613', '18'],
    ['1.1616', '18'], ['1.1617', '1,5'], ['1.1623', '6,75']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('svar i flera delar och flerval', () => {
  for (const [id, r, fel] of [['1.1614', [3, 7], [7, 3]], ['1.1615', [1, 4], [4, 1]], ['1.1619', [3, -4], [-3, 4]],
    ['1.1620', [4, 2], [2, 4]], ['1.1622', [3, 0.25], [4, 0.5]]]) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v), i), true, id + ' ' + v));
    fel.forEach((v, i) => assert.equal(grade(Q(id), String(v), i), false, id + ' fel ' + v));
  }
  for (const id of ['1.1607', '1.1621']) assert.equal(Q(id).svarsstruktur, 'mängd', id);
  for (const id of ['1.1593', '1.1599', '1.1610', '1.1618']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.equal(q.alternativ[0].ratt, false, id);
  }
});
