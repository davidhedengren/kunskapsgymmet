'use strict';
// Ma2 linjära ekvationssystem (1.1561–1.1592), påfyllnad 2026-12-10 (omgång 33).
// Talpar rättas del för del med appens rättning, och talsvar och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 linjära ekvationssystem 2026-12-10');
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
  assert.equal(nya[0].id, '1.1561'); assert.equal(nya[31].id, '1.1592');
});

test('talpar rättas del för del', () => {
  const par = { '1.1561': [7, 3], '1.1562': [3, 9], '1.1563': [3, 4], '1.1565': [4, 7], '1.1566': [35, 20], '1.1567': [17, 11],
    '1.1571': [12, 7], '1.1572': [15, 5], '1.1573': [5, 2], '1.1574': [4, 4], '1.1575': [2, -3], '1.1576': [5, 6],
    '1.1579': [120, 80], '1.1580': [8, 7], '1.1581': [11, 7], '1.1582': [3, 1], '1.1583': [5, 3], '1.1584': [6, 4],
    '1.1585': [810, 90], '1.1587': [4, 6], '1.1588': [36, 12], '1.1590': [1.5, 3.5], '1.1591': [1, 5], '1.1592': [70, 50] };
  for (const [id, r] of Object.entries(par)) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v).replace('.', ','), i), true, `${id} del ${i} ${v}`));
  }
  /* Ombytt ordning eller fel tecken godtas inte. */
  for (const [id, i, v] of [['1.1561', 0, '3'], ['1.1566', 1, '35'], ['1.1575', 1, '3'], ['1.1585', 1, '180'], ['1.1590', 0, '3,5'],
    ['1.1592', 0, '50'], ['1.1579', 0, '80']]) assert.equal(grade(Q(id), v, i), false, `${id} del ${i} ${v}`);
});

test('talsvar och flerval', () => {
  for (const [id, r, f] of [['1.1577', '7', '9'], ['1.1586', '6', '3'], ['1.1589', '2', '3']]) {
    assert.equal(grade(Q(id), r), true, id); assert.equal(grade(Q(id), f), false, id);
  }
  for (const id of ['1.1564', '1.1568', '1.1569', '1.1570', '1.1578']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
  }
});
