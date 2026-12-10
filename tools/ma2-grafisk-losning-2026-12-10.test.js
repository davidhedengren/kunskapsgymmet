'use strict';
// Ma2 grafisk lösning av ekvationssystem (1.1625–1.1656), påfyllnad 2026-12-10 (omgång 35).
// Talpar rättas del för del med appens rättning, och talsvar, mängder, uttryck och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 grafisk lösning 2026-12-10');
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
  assert.equal(nya[0].id, '1.1625'); assert.equal(nya[31].id, '1.1656');
});

test('talpar rättas del för del', () => {
  const par = { '1.1625': [2, 4], '1.1626': [3, 1], '1.1627': [-2, 2], '1.1628': [-2, -3], '1.1630': [3, 7], '1.1632': [3, 4],
    '1.1634': [3, 2], '1.1636': [2.5, 3.4], '1.1637': [1.5, 2], '1.1638': [2, 8], '1.1640': [-2, -1], '1.1643': [4, -1],
    '1.1645': [2.82, 1.77], '1.1646': [-1, 3], '1.1647': [1.6, 3.4], '1.1649': [10, 13900], '1.1655': [4, 2, 8] };
  for (const [id, r] of Object.entries(par)) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v).replace('.', ','), i), true, `${id} del ${i} ${v}`));
  }
  for (const [id, i, v] of [['1.1625', 0, '4'], ['1.1627', 0, '2'], ['1.1637', 0, '3'], ['1.1640', 1, '1'], ['1.1655', 0, '-4']])
    assert.equal(grade(Q(id), v, i), false, `${id} del ${i} ${v}`);
  /* 1.1645: exakta värden godtas inom toleransen. */
  assert.equal(grade(Q('1.1645'), '2,818', 0), true); assert.equal(grade(Q('1.1645'), '1,773', 1), true);
});

test('talsvar, mängder, uttryck och flerval', () => {
  for (const [id, r, f] of [['1.1631', '15', '220'], ['1.1633', '6', '4'], ['1.1635', '5', '2'], ['1.1641', '25', '95'],
    ['1.1648', '-2', '2'], ['1.1650', '4', '8'], ['1.1652', '19,2', '9,6'], ['1.1653', '13', '12'], ['1.1654', '-1', '1']]) {
    assert.equal(grade(Q(id), r), true, id); assert.equal(grade(Q(id), f), false, id);
  }
  for (const [id, r] of [['1.1644', [-1, 2]], ['1.1651', [-2, 4]], ['1.1656', [-3, 1]]]) {
    assert.equal(Q(id).svarsstruktur, 'mängd', id);
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v), i), true, `${id} ${v}`));
  }
  assert.equal(Q('1.1642').svarstyp, 'uttryck'); assert.equal(Q('1.1642').rättSvar, 'y=3x');
  for (const id of ['1.1629', '1.1639']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
  }
});
