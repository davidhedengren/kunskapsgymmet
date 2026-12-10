'use strict';
// Ma2 avståndsformeln och mittpunktsformeln (3.2210–3.2241), påfyllnad 2026-12-10 (omgång 41).
// Talsvar, decimalsvar, punkter som ordnade svar och flerval rättas med appens rättning.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 avstånd mittpunkt 2026-12-10');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

test('32 nya kort finns', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '3.2210'); assert.equal(nya[31].id, '3.2241');
});

test('talsvar godtas med och utan enhet, felaktiga svar underkänns', () => {
  for (const [id, ratt, fel] of [['3.2211', ['9'], '6'], ['3.2212', ['29'], '41'], ['3.2216', ['26', '26 m'], '34'],
    ['3.2218', ['7,21', '7,2', '7,211'], '52'], ['3.2220', ['12'], '2'], ['3.2222', ['30'], '17'], ['3.2227', ['500', '500 m'], '10'],
    ['3.2228', ['5,39', '5,4'], '7'], ['3.2229', ['9,43', '9,4'], '13'], ['3.2232', ['-10', '−10'], '6'], ['3.2234', ['1,5', '1.5'], '3'],
    ['3.2237', ['40'], '80'], ['3.2239', ['24'], '48'], ['3.2240', ['48'], '96']]) {
    for (const r of ratt) assert.equal(grade(Q(id), r), true, `${id} ${r}`);
    assert.equal(grade(Q(id), fel), false, `${id} ${fel}`);
  }
});

test('punkter och ordnade svar rättas del för del', () => {
  for (const [id, svar] of [['3.2210', ['6', '-1']], ['3.2215', ['-1', '-1']], ['3.2217', ['-3', '-2']], ['3.2219', ['3,5', '0,5']],
    ['3.2221', ['50', '32']], ['3.2224', ['5', '-2']], ['3.2230', ['9', '-3']], ['3.2233', ['4', '6']], ['3.2236', ['0', '6']],
    ['3.2238', ['-4', '-8']]]) {
    assert.equal(JSON.stringify(Q(id).rättSvar.map(String)), JSON.stringify(svar.map((s) => String(Number(s.replace(',', '.'))))), id);
    svar.forEach((s, i) => assert.equal(grade(Q(id), s, i), true, `${id} ${s}`));
    assert.equal(grade(Q(id), svar[1], 0) && svar[0] !== svar[1], false, `${id}: fel ordning`);
  }
  assert.equal(grade(Q('3.2225'), '3', 0), true); assert.equal(grade(Q('3.2225'), '-1', 1), true); assert.equal(grade(Q('3.2225'), '5', 2), true);
  assert.equal(grade(Q('3.2225'), '10', 2), false);
  assert.equal(grade(Q('3.2226'), '5,83', 0), true); assert.equal(grade(Q('3.2226'), '5,831', 1), true); assert.equal(grade(Q('3.2226'), '34', 0), false);
  assert.equal(grade(Q('3.2241'), '1', 0), true); assert.equal(grade(Q('3.2241'), '6,32', 1), true); assert.equal(grade(Q('3.2241'), '40', 1), false);
});

test('flerval: rätt alternativ är rättSvar och står inte först', () => {
  const fl = nya.filter((q) => q.svarstyp === 'alternativ').map((q) => q.id);
  assert.equal(JSON.stringify(fl), JSON.stringify(['3.2213', '3.2214', '3.2223', '3.2231', '3.2235']));
  for (const id of fl) {
    const q = Q(id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    assert.equal(q.alternativ[0].ratt, false, id);
  }
});
