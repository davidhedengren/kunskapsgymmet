'use strict';
// Ma3c tangent och sekant (1.1528–1.1559), andra påfyllnaden 2026-12-10 (omgång 44).
// Talsvar rättas med appens rättning; uttryckssvar och flerval kontrolleras.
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 tangent_sekant 2 2026-12-10');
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
  assert.equal(nya[0].id, '1.1528'); assert.equal(nya[31].id, '1.1559');
});

test('talsvar rättas, även med enhet och decimalkomma', () => {
  const ratt = [['1.1528', '-4'], ['1.1529', '45'], ['1.1530', '-2,5'], ['1.1531', '13'], ['1.1532', '1,5'], ['1.1535', '0,5'],
    ['1.1536', '2,75'], ['1.1537', '-0,6'], ['1.1538', '-0,5'], ['1.1539', '12,5 m/s'], ['1.1540', '6,01'], ['1.1541', '0,69'],
    ['1.1541', '0,693'], ['1.1543', '20'], ['1.1544', '6'], ['1.1545', '-0,67'], ['1.1545', '-2/3'], ['1.1547', '30'],
    ['1.1548', '27'], ['1.1549', '3,5'], ['1.1550', '7'], ['1.1551', '10'], ['1.1552', '14'], ['1.1553', '4,5'],
    ['1.1554', '2,45'], ['1.1556', '28'], ['1.1557', '-5'], ['1.1558', '11'], ['1.1559', '1,53']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1528', '4'], ['1.1529', '55'], ['1.1530', '2,5'], ['1.1531', '26'], ['1.1532', '-1,5'], ['1.1536', '0,36'],
    ['1.1539', '30'], ['1.1543', '50'], ['1.1544', '-2'], ['1.1545', '0,67'], ['1.1548', '54'], ['1.1549', '7'],
    ['1.1551', '-2'], ['1.1552', '35'], ['1.1553', '9'], ['1.1554', '-2,45'], ['1.1556', '176'], ['1.1557', '5'],
    ['1.1558', '-1'], ['1.1559', '-1,53']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('uttryckssvar och flerval', () => {
  /* Tangentekvationer och uttryck i h rättas av nerdamer i appen; testets ersättning klarar bara x utan y =. */
  assert.equal(Q('1.1542').rättSvar, 'y=2x-3'); assert.equal(Q('1.1542').svarFormat, 'uttryck');
  assert.equal(Q('1.1555').rättSvar, 'y=12x-16'); assert.equal(Q('1.1555').svarFormat, 'uttryck');
  assert.equal(Q('1.1546').rättSvar, '2h-4'); assert.equal(Q('1.1546').svarFormat, 'uttryck');
  for (const id of ['1.1533', '1.1534']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.equal(q.alternativ[0].ratt, false, id);
  }
});
