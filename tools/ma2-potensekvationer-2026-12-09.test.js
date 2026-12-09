'use strict';
// Ma2 potensekvationer (2.1806–2.1837), påfyllnad 2026-12-09 (omgång 18).
// Talsvar med och utan enhet, decimaler med räknare, alla lösningar (mängd), ordnade svar och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 potensekvationer 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('talsvar: rätt godtas och fel underkänns', () => {
  const ratt = [['2.1807', '10'], ['2.1808', '0,1'], ['2.1809', '-4'], ['2.1811', '8'], ['2.1812', '1,5'], ['2.1812', '1,5 m'],
    ['2.1814', '121'], ['2.1815', '3 dm'], ['2.1819', '3,68'], ['2.1819', '3,684'], ['2.1820', '2,89'], ['2.1822', '125'],
    ['2.1823', '1,1'], ['2.1824', '6'], ['2.1826', '-5'], ['2.1827', '14,4'], ['2.1827', '14,4 cm'], ['2.1830', '4,92'],
    ['2.1831', '9,7'], ['2.1831', '9,7 %'], ['2.1833', '14,5'], ['2.1835', '12,4']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1807', '100'], ['2.1808', '0,01'], ['2.1809', '4'], ['2.1811', '2'], ['2.1812', '1,125'], ['2.1814', '5,5'],
    ['2.1815', '9'], ['2.1819', '16,7'], ['2.1820', '40'], ['2.1822', '15,6'], ['2.1823', '1,4641'], ['2.1824', '216'],
    ['2.1826', '5'], ['2.1827', '1,44'], ['2.1830', '119,4'], ['2.1831', '90,3'], ['2.1833', '50'], ['2.1835', '20']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('alla lösningar och ordnade svar', () => {
  const mangd = { '2.1806': [-11, 11], '2.1810': [-5, 5], '2.1816': [5, -7], '2.1817': [-0.7, 0.7], '2.1818': [-6, 6],
    '2.1821': [8, -2], '2.1825': [5, -4], '2.1828': [-5, -1, 1, 5], '2.1829': [-3, 0, 3], '2.1834': [4, -2], '2.1836': [1, 2],
    '2.1837': [3, -1] };
  for (const [id, r] of Object.entries(mangd)) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v).replace('.', ','), i), true, id + ' ' + v));
  }
  assert.equal(grade(Q('2.1816'), '7', 1), false, '2.1816 fel tecken');
  assert.equal(grade(Q('2.1832'), '5', 0), true); assert.equal(grade(Q('2.1832'), '49', 1), true);
  assert.equal(grade(Q('2.1832'), '7', 1), false, '2.1832 roten i stället för k');
});

test('flerval', () => {
  const q = Q('2.1813');
  assert.equal(q.svarstyp, 'alternativ');
  assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar);
  assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar));
});

test('32 nya kort', () => assert.equal(nya.length, 32));
