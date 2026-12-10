'use strict';
// Ma2 bestämma linjära funktioner (1.1497–1.1528), påfyllnad 2026-12-10 (omgång 29).
// Ekvationer och funktioner rättas som uttryck, talsvar med appens rättning, och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 bestämma linjära funktioner 2026-12-10');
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
  assert.equal(nya[0].id, '1.1497'); assert.equal(nya[31].id, '1.1528');
});

test('ekvationer rättas som uttryck', () => {
  const ratt = [['1.1497', 'y=3x-2'], ['1.1498', 'y = 6 - 3x'], ['1.1499', 'y=-4x+9'], ['1.1500', 'f(x)=3x+7'], ['1.1501', 'y=2x-3'],
    ['1.1502', 'K(x)=200+40x'], ['1.1505', 'y=-x'], ['1.1507', 'y=3x+5'], ['1.1509', 'y=0,5x+3'], ['1.1510', 'y=-2x+3'],
    ['1.1511', 'f(x)=1,5x+2'], ['1.1512', 'y=-x/3+3'], ['1.1516', 'y=0,5x-3'], ['1.1519', 'f(x)=3x-5'],
    ['1.1522', 'y=-0,5x+3'], ['1.1527', 'f(x)=6x-5'], ['1.1528', 'y=0,5x+4']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1497', 'y=3x+2'], ['1.1501', 'y=2x+3'], ['1.1512', 'y=3x+3'], ['1.1528', 'y=2x+1']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  /* V(t) med variabeln t rättas av nerdamer i appen (som Ma1:s V(t)-kort); testets ersättning klarar bara x. */
  assert.equal(Q('1.1513').rättSvar, 'V(t)=-15t+120'); assert.equal(Q('1.1513').svarFormat, 'uttryck');
});

test('talsvar', () => {
  const ratt = [['1.1503', '12'], ['1.1504', '-3'], ['1.1508', '350'], ['1.1514', '19'], ['1.1515', '300'], ['1.1517', '-2'],
    ['1.1520', '575'], ['1.1521', '14'], ['1.1523', '15'], ['1.1524', '-1,5'], ['1.1525', '4'], ['1.1526', '3,5']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1503', '36'], ['1.1504', '3'], ['1.1508', '450'], ['1.1514', '25'], ['1.1515', '900'], ['1.1517', '2'],
    ['1.1520', '46'], ['1.1521', '10'], ['1.1523', '45'], ['1.1524', '1,5'], ['1.1525', '-4'], ['1.1526', '7']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('flerval', () => {
  for (const id of ['1.1506', '1.1518']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    for (const a of q.alternativ.filter((x) => !x.ratt)) assert.ok(a.kommentar.length > 15, id);
  }
});
