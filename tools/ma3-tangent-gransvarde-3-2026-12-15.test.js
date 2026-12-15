'use strict';
// Ma3c tangent och sekant (1.1629–1.1660, omgång 52) och gränsvärde (1.1661–1.1692, omgång 53), påfyllnad 2026-12-15.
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
const nya = b.window.BANKMATO1.filter((q) => ['ma3 tangent_sekant 3 2026-12-15', 'ma3 gransvarde 3 2026-12-15'].includes(q.tillagd));
const Q = (id) => { const q = nya.find((x) => x.id === id); assert.ok(q, id); return q; };
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('64 nya kort finns', () => {
  assert.equal(nya.length, 64);
  assert.equal(nya[0].id, '1.1629'); assert.equal(nya[63].id, '1.1692');
});

test('talsvar rättas, även med decimalkomma, bråk och enhet', () => {
  const ratt = [['1.1629', '1,2'], ['1.1630', '110'], ['1.1631', '9'], ['1.1632', '-0,4'], ['1.1634', '17'], ['1.1635', '-6'],
    ['1.1636', '35'], ['1.1636', '35 m/min'], ['1.1637', '600'], ['1.1638', '-12'], ['1.1639', '-8'], ['1.1640', '19'],
    ['1.1641', '10,5'], ['1.1644', '7,35'], ['1.1645', '0,4'], ['1.1646', '7,5'], ['1.1648', '1/6'], ['1.1648', '0,167'],
    ['1.1650', '18'], ['1.1651', '-7'], ['1.1652', '25'], ['1.1653', '21'], ['1.1654', '8,5'], ['1.1656', '5,42'],
    ['1.1657', '2,83'],
    ['1.1661', '-2,5'], ['1.1662', '33'], ['1.1663', '2,4'], ['1.1664', '1,2'], ['1.1665', '220'], ['1.1667', '17'],
    ['1.1668', '1500'], ['1.1668', '1 500 kr'], ['1.1669', '19'], ['1.1670', '-26'], ['1.1672', '5/3'], ['1.1672', '1,67'],
    ['1.1673', '-13'], ['1.1674', '0,4'], ['1.1675', '-3,5'], ['1.1676', '2718'], ['1.1676', '2718,28'], ['1.1677', '-4,75'],
    ['1.1678', '-4,5'], ['1.1679', '2,25'], ['1.1681', '28'], ['1.1682', '-0,75'], ['1.1682', '-3/4'], ['1.1683', '0,375'],
    ['1.1683', '3/8'], ['1.1684', '4/3'], ['1.1684', '1,33'], ['1.1689', '53,8'], ['1.1690', '-2/27'], ['1.1690', '-0,074'],
    ['1.1692', '120']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1629', '-1,2'], ['1.1630', '55'], ['1.1631', '27'], ['1.1632', '0,4'], ['1.1634', '12'], ['1.1635', '6'],
    ['1.1636', '140'], ['1.1637', '1200'], ['1.1638', '12'], ['1.1639', '8'], ['1.1640', '16'], ['1.1641', '2,1'],
    ['1.1644', '3,675'], ['1.1645', '1,2'], ['1.1646', '30'], ['1.1648', '6'], ['1.1650', '3600'], ['1.1651', '7'],
    ['1.1652', '50'], ['1.1653', '25'], ['1.1654', '5,5'], ['1.1656', '1,98'], ['1.1657', '8'],
    ['1.1661', '3'], ['1.1662', '15'], ['1.1663', '12'], ['1.1664', '6'], ['1.1665', '20'], ['1.1667', '2'],
    ['1.1668', '8000'], ['1.1669', '13'], ['1.1670', '-3'], ['1.1672', '3/5'], ['1.1673', '-1'], ['1.1674', '2'],
    ['1.1675', '3,5'], ['1.1676', '2000'], ['1.1677', '4,75'], ['1.1678', '3'], ['1.1679', '4'], ['1.1681', '-28'],
    ['1.1682', '0,75'], ['1.1683', '3'], ['1.1684', '2'], ['1.1689', '85'], ['1.1690', '2/27'], ['1.1692', '30']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('svar med flera namngivna rutor rättas ruta för ruta', () => {
  const fall = [['1.1658', ['39', '13,5']], ['1.1659', ['-2', '5']], ['1.1660', ['-2', '6']], ['1.1680', ['1500', '400']],
    ['1.1685', ['18', '250']], ['1.1686', ['3', '8']], ['1.1687', ['4', '-1']], ['1.1688', ['3', '-18']], ['1.1691', ['5', '1']]];
  for (const [id, svar] of fall) {
    const q = Q(id);
    assert.equal(q.svarEtiketter.length, svar.length, id);
    svar.forEach((v, i) => assert.equal(grade(q, v, i), true, `${id} ruta ${i} ${v}`));
  }
  assert.equal(grade(Q('1.1687'), '1', 1), false);
  assert.equal(grade(Q('1.1688'), '18', 1), false);
  for (const id of ['1.1659', '1.1660']) assert.equal(Q(id).svarsstruktur, 'mängd', id);
});

test('uttryckssvar och flerval', () => {
  /* Tangentekvationer och uttryck i h rättas av nerdamer i appen; här kontrolleras format och facit. */
  assert.equal(Q('1.1642').rättSvar, 'y=-1.5x+4'); assert.equal(Q('1.1642').svarFormat, 'uttryck');
  assert.equal(Q('1.1647').rättSvar, 'y=0.5x+1'); assert.equal(Q('1.1647').svarFormat, 'uttryck');
  assert.equal(Q('1.1643').rättSvar, 'h+1'); assert.equal(Q('1.1643').svarFormat, 'uttryck');
  for (const id of ['1.1633', '1.1649', '1.1655', '1.1666', '1.1671']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.equal(q.alternativ[0].ratt, false, id);
  }
});
