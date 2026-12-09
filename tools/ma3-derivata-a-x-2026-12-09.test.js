'use strict';
/* Ma3 derivatan av a^x, påfyllnad 2026-12-09 (Uppgiftslabbet agent/MA3_DERIVATA_A_X_2026-12-09.md):
   rätta svar godtas med och utan enhet, uttryck med ln, ordnade svar, deluppgifter och flerval; fel nekas. */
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
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 derivata_a_x 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};
/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i x (ln och e tillåtna). */
c.algebraisktLika = (a, b) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/ln/g, 'L').replace(/(\d)([a-zL(])/g, '$1*$2')
    .replace(/([x)])([L(\d])/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/\^/g, '**');
  try {
    const f = (s) => Function('x', 'e', 'L', 'return ' + js(s));
    return [0.3, 1.7, -2.2].every((v) => Math.abs(f(a)(v, Math.E, Math.log) - f(b)(v, Math.E, Math.log)) < 1e-9);
  } catch { return false; }
};

test('32 kort 2.1666–2.1697', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '2.1666');
  assert.equal(nya.at(-1).id, '2.1697');
});

test('talsvar och uttryck: rätt godtas, fel nekas', () => {
  const ratt = [['2.1666', '9^x*ln(9)'], ['2.1667', '-2*3^x*ln(3)'], ['2.1669', 'e^(x*ln(3))'], ['2.1670', '5'],
    ['2.1671', '4*ln(2)'], ['2.1672', '121,6'], ['2.1672', '122'], ['2.1674', '5*2^x*ln(2)-3'], ['2.1675', '3*ln(2)*2^(3x)'],
    ['2.1675', '8^x*ln(8)'], ['2.1676', '22,1'], ['2.1676', '22,1 %'], ['2.1677', '100*ln(10)'], ['2.1678', '-1,39'], ['2.1679', '3^x*ln(3)'],
    ['2.1680', '794,5'], ['2.1681', '-9,71'], ['2.1682', '1,649'], ['2.1683', '2,29'], ['2.1685', '1,38'],
    ['2.1686', '0,61'], ['2.1688', '0,135'], ['2.1688', '0,13'], ['2.1689', '4,36'], ['2.1691', '1/e'], ['2.1691', 'e^(-1)'], ['2.1692', 'ln(72)'],
    ['2.1692', '3*ln(2)+2*ln(3)'], ['2.1693', '5,91'], ['2.1694', '1,91'], ['2.1696', '1,284'], ['2.1697', '18874'], ['2.1697', '18 874 kr']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1666', 'x*9^(x-1)'], ['2.1667', '-2*3^x'], ['2.1669', 'e^(3x)'], ['2.1670', '3'], ['2.1671', '4'], ['2.1672', '450'],
    ['2.1674', '5*2^x*ln(2)'], ['2.1675', '3*2^(3x)'], ['2.1676', '25'], ['2.1677', '20'], ['2.1678', '1,39'], ['2.1679', 'e^(x*ln(3))'],
    ['2.1680', '600'], ['2.1681', '9,71'], ['2.1682', '1,5'], ['2.1683', '2,5'], ['2.1685', '1,47'], ['2.1686', '2'], ['2.1688', '0,43'],
    ['2.1689', '2,5'], ['2.1691', 'e'], ['2.1692', 'ln(6)'], ['2.1693', '12,3'], ['2.1694', '0,91'], ['2.1696', '1,5'], ['2.1697', '12000']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('flera svar, deluppgifter och flerval', () => {
  for (const [id, v] of [['2.1684', ['3,58', '21,50', '1,86']], ['2.1687', ['-0,128', '5,42']], ['2.1695', ['2', '3']]]) {
    const q = Q(id);
    v.forEach((x, i) => assert.equal(grade(q, x, i), true, id + ' ' + x));
    assert.equal(grade(q, '1000', 0), false, id);
  }
  assert.equal(grade(Q('2.1695'), '3', 0), false, 'C och a i fel fält');
  const q = Q('2.1684');
  assert.equal(q.spelDelning, 'deluppgifter');
  assert.ok(q.spelIntro && q.t.startsWith(q.spelIntro));
  for (const x of nya.filter((y) => y.svarstyp === 'alternativ')) {
    assert.equal(x.alternativ.filter((a) => a.ratt).length, 1, x.id);
    assert.ok(x.alternativ.every((a) => a.ratt || a.kommentar), x.id);
  }
});
