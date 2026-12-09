'use strict';
/* Ma3c derivatans definition, påfyllnad 2026-12-09 (Uppgiftslabbet agent/MA3_DERIVATANS_DEFINITION_2026-12-09.md):
   rätta svar godtas med och utan enhet, uttryck, mängder, ordnade svar, deluppgifter och flerval; fel nekas. */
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 derivatans_definition 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};
/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i x och h (som i testet från 2026-12-07). */
c.algebraisktLika = (a, b) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/²/g, '^2').replace(/,/g, '.').replace(/(\d)([a-z(])/g, '$1*$2')
    .replace(/\)\(/g, ')*(').replace(/\^/g, '**');
  try {
    const f = (s) => Function('x', 'h', 'return ' + js(s));
    return [0.3, 1.7, -2.2].every((v) => Math.abs(f(a)(v, v) - f(b)(v, v)) < 1e-9);
  } catch { return false; }
};

test('32 kort 2.1634–2.1665', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '2.1634');
  assert.equal(nya.at(-1).id, '2.1665');
});

test('talsvar och uttryck: rätt godtas, fel nekas', () => {
  const ratt = [['2.1635', '1'], ['2.1636', '-3,5'], ['2.1638', '-8'], ['2.1639', '-9'], ['2.1640', '1,4'], ['2.1642', '19'],
    ['2.1644', '8+h'], ['2.1644', 'h+8'], ['2.1645', '-7'], ['2.1646', '9'], ['2.1646', '9 m/s'], ['2.1647', '15'], ['2.1648', '0,75'],
    ['2.1648', '3/4'], ['2.1649', '70'], ['2.1651', '13'], ['2.1651', '13 m/s'], ['2.1653', '28'], ['2.1654', '2x+5'], ['2.1654', '5+2x'],
    ['2.1656', '-5'], ['2.1656', '-5 m/s'], ['2.1657', '0,6'], ['2.1658', '48'], ['2.1659', '0,5'], ['2.1659', '1/2'], ['2.1660', '0,3'],
    ['2.1661', '-3'], ['2.1662', '6x^2'], ['2.1662', '6x²'], ['2.1664', '32'], ['2.1665', '1,5']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1635', '3'], ['2.1636', '3,5'], ['2.1638', '8'], ['2.1639', '9'], ['2.1640', '7'], ['2.1642', '12'], ['2.1644', '8'],
    ['2.1644', '16+h'], ['2.1645', '7'], ['2.1646', '17'], ['2.1647', '3'], ['2.1648', '1,5'], ['2.1649', '40'], ['2.1651', '9'],
    ['2.1653', '27'], ['2.1654', '2x'], ['2.1656', '5'], ['2.1657', '4,6'], ['2.1658', '64'], ['2.1659', '3'], ['2.1660', '0,5'],
    ['2.1661', '3'], ['2.1662', '2x^2'], ['2.1664', '16'], ['2.1665', '13']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('flera svar och deluppgifter', () => {
  for (const [id, v] of [['2.1634', ['4', '3,1', '3']], ['2.1643', ['6', '0', '3']], ['2.1655', ['-3', '3']], ['2.1663', ['-2', '5']]]) {
    const q = Q(id);
    v.forEach((x, i) => assert.equal(grade(q, x, i), true, id + ' ' + x));
    assert.equal(grade(q, '1000', 0), false, id);
  }
  assert.equal(grade(Q('2.1663'), '5', 0), false, 'b och c i fel fält');
  for (const id of ['2.1634', '2.1643']) {
    const q = Q(id);
    assert.equal(q.spelDelning, 'deluppgifter', id);
    assert.ok(q.spelIntro && q.t.startsWith(q.spelIntro), id);
  }
  for (const q of nya.filter((x) => x.svarstyp === 'alternativ')) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
  }
});
