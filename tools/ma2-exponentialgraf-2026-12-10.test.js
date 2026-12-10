'use strict';
// Ma2 exponentialgraf (2.1902–2.1933), påfyllnad 2026-12-10 (omgång 23).
// Talsvar med och utan enhet, decimaler och bråk, formler, ordnade svar och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 exponentialgraf 2026-12-10');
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
  assert.equal(nya[0].id, '2.1902'); assert.equal(nya[31].id, '2.1933');
});

test('talsvar med och utan enhet, decimaler och bråk', () => {
  const ratt = [['2.1902', '40'], ['2.1903', '0,4'], ['2.1905', '12000'], ['2.1905', '12 000'], ['2.1907', '35'], ['2.1907', '35 %'],
    ['2.1909', '1'], ['2.1910', '32 g'], ['2.1911', '18'], ['2.1912', '57'], ['2.1914', '50'], ['2.1914', '50 min'], ['2.1915', '25'],
    ['2.1917', '-4'], ['2.1918', '4,5'], ['2.1918', '9/2'], ['2.1919', '70'], ['2.1920', '2488,32'], ['2.1920', '2488'], ['2.1922', '60'],
    ['2.1925', '14'], ['2.1925', '14 år'], ['2.1926', '54'], ['2.1927', '16'], ['2.1928', '17'], ['2.1929', '16/3'], ['2.1929', '5,33'],
    ['2.1931', '35,4'], ['2.1931', '35,36 g'], ['2.1933', '33,75']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1902', '30'], ['2.1903', '2,5'], ['2.1907', '1,35'], ['2.1909', '2'], ['2.1917', '4'], ['2.1918', '4'], ['2.1919', '35'],
    ['2.1920', '2400'], ['2.1925', '13'], ['2.1927', '34'], ['2.1928', '16'], ['2.1929', '8'], ['2.1931', '50'], ['2.1933', '22,5']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('formler och ordnade svar', () => {
  assert.equal(grade(Q('2.1916'), '40*0,5^x'), true);
  assert.equal(grade(Q('2.1916'), '40·0,5^x'), true);
  assert.equal(grade(Q('2.1916'), '20*0,5^x'), false);
  assert.equal(grade(Q('2.1924'), '96*0,5^x'), true);
  assert.equal(grade(Q('2.1924'), '48*0,5^x'), false);
  for (const [id, r] of [['2.1930', [3, 24]], ['2.1932', [20, 0.4]]]) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v).replace('.', ','), i), true, id + ' ' + v));
  }
  assert.equal(grade(Q('2.1930'), '24', 0), false); assert.equal(grade(Q('2.1932'), '50', 0), false);
});

test('flervalen har ett rätt alternativ med kommentarer på de fel', () => {
  for (const id of ['2.1904', '2.1906', '2.1908', '2.1913', '2.1921', '2.1923']) {
    const q = Q(id);
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, id);
    for (const a of q.alternativ.filter((x) => !x.ratt)) assert.ok(a.kommentar.length > 20, id);
  }
});
