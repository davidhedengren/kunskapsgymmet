'use strict';
/* Ma3c största och minsta värde, påfyllnad 2026-12-09 (Uppgiftslabbet agent/MA3_STORSTA_MINSTA_2026-12-09.md):
   rätta svar godtas med och utan enhet, ordnade svar (största, minsta), deluppgifter och flerval; fel nekas. */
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 storsta_minsta 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 kort 3.1561–3.1592', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '3.1561');
  assert.equal(nya.at(-1).id, '3.1592');
});

test('enkla talsvar: rätt godtas, fel nekas', () => {
  const ratt = [['3.1563', '13'], ['3.1564', '-7'], ['3.1567', '-6'], ['3.1568', '-2'], ['3.1570', '700'], ['3.1570', '700 kr'],
    ['3.1572', '11'], ['3.1573', '-4'], ['3.1574', '-10'], ['3.1574', '-10 °C'], ['3.1577', '14,4'], ['3.1577', '14,4 kW'],
    ['3.1581', '7'], ['3.1581', '7 h'], ['3.1582', '32'], ['3.1587', '14'], ['3.1588', '8'], ['3.1589', '-12'], ['3.1590', '15'],
    ['3.1590', '15 km'], ['3.1591', '-11']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['3.1563', '-1'], ['3.1564', '4'], ['3.1567', '4'], ['3.1568', '1'], ['3.1570', '30'], ['3.1572', '-3'], ['3.1573', '12'],
    ['3.1574', '6'], ['3.1577', '36'], ['3.1581', '14'], ['3.1582', '2'], ['3.1587', '7'], ['3.1588', '5,3'], ['3.1589', '12'],
    ['3.1590', '25'], ['3.1591', '5']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade svar och deluppgifter', () => {
  const ordnad = [['3.1561', ['12', '-3', '21']], ['3.1562', ['7', '-2']], ['3.1566', ['7', '3']], ['3.1566', ['7 dm', '3 dm']],
    ['3.1571', ['16', '-16', '65']], ['3.1575', ['7', '-20']], ['3.1576', ['-1', '3']], ['3.1579', ['9', '-3']], ['3.1580', ['5', '-27']],
    ['3.1583', ['3,39', '0,61']], ['3.1585', ['-5', '27']], ['3.1586', ['22,8', '12']], ['3.1592', ['-3', '-4']]];
  for (const [id, v] of ordnad) {
    const q = Q(id);
    v.forEach((x, i) => assert.equal(grade(q, x, i), true, id + ' ' + x));
    assert.equal(grade(q, '1000', 0), false, id);
  }
  assert.equal(grade(Q('3.1575'), '-20', 0), false, 'största och minsta i fel fält');
  assert.equal(grade(Q('3.1583'), '3,5', 0), false);
  for (const id of ['3.1561', '3.1571']) {
    const q = Q(id);
    assert.equal(q.spelDelning, 'deluppgifter', id);
    assert.ok(q.spelIntro && q.t.startsWith(q.spelIntro), id);
  }
  for (const q of nya.filter((x) => x.svarstyp === 'alternativ')) {
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, q.id);
    assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar), q.id);
  }
});
