'use strict';
// Ma2 substitutionsmetoden (1.1593–1.1624), påfyllnad 2026-12-10 (omgång 34).
// Talpar rättas del för del med appens rättning, och talsvar, mängder och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 substitutionsmetoden 2026-12-10');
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
  assert.equal(nya[0].id, '1.1593'); assert.equal(nya[31].id, '1.1624');
});

test('talpar rättas del för del', () => {
  const par = { '1.1593': [3, 12], '1.1594': [9, 3], '1.1595': [5, 3], '1.1599': [3, 5], '1.1600': [5, 7], '1.1601': [11, 8],
    '1.1603': [5, 13], '1.1604': [12, 6], '1.1605': [6, 5], '1.1606': [1, 3], '1.1607': [-3, 13], '1.1608': [6, 2],
    '1.1610': [140, 70], '1.1612': [7, 4], '1.1613': [3, 9], '1.1616': [4, 9], '1.1617': [8, 5], '1.1618': [16, 6],
    '1.1619': [4, 3.5], '1.1620': [4, 17], '1.1622': [27, 11] };
  for (const [id, r] of Object.entries(par)) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v).replace('.', ','), i), true, `${id} del ${i} ${v}`));
  }
  for (const [id, i, v] of [['1.1594', 0, '3'], ['1.1607', 0, '3'], ['1.1619', 1, '3'], ['1.1620', 1, '16'], ['1.1622', 0, '11']])
    assert.equal(grade(Q(id), v, i), false, `${id} del ${i} ${v}`);
});

test('talsvar, mängder och flerval', () => {
  for (const [id, r, f] of [['1.1596', '8', '2'], ['1.1602', '7', '14'], ['1.1611', '1', '-1'], ['1.1621', '5', '-5'], ['1.1624', '6', '-6']]) {
    assert.equal(grade(Q(id), r), true, id); assert.equal(grade(Q(id), f), false, id);
  }
  for (const [id, r] of [['1.1615', [-1, 3]], ['1.1623', [-3, 4]]]) {
    assert.equal(Q(id).svarstyp, 'flera_delar', id);
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v), i), true, `${id} ${v}`));
  }
  for (const id of ['1.1597', '1.1598', '1.1609', '1.1614']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
  }
});
