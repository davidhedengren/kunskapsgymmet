'use strict';
// Ma2 linjära representationer (1.1529–1.1560), påfyllnad 2026-12-10 (omgång 32).
// Formler rättas som uttryck, talsvar och lösningar med appens rättning, och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 linjära representationer 2026-12-10');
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
  assert.equal(nya[0].id, '1.1529'); assert.equal(nya[31].id, '1.1560');
});

test('formler rättas som uttryck', () => {
  const ratt = [['1.1529', 'y=4x+2'], ['1.1529', 'y = 2 + 4x'], ['1.1530', 'y=-0,5x+10'], ['1.1536', 'y=3x-2'],
    ['1.1541', 'y=2,5x-4'], ['1.1542', 'y=1-3x'], ['1.1546', 'y=5x+10']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1529', 'y=2x+4'], ['1.1530', 'y=0,5x+10'], ['1.1536', 'y=3x+2'], ['1.1541', 'y=2,5x+4'],
    ['1.1542', 'y=-3x-1'], ['1.1546', 'y=10x+5']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  /* Formler med K, L och bråk rättas av nerdamer i appen; testets ersättning klarar bara y och x. */
  for (const id of ['1.1531', '1.1532', '1.1539', '1.1545']) assert.equal(Q(id).svarFormat, 'uttryck', id);
});

test('talsvar och lösningar', () => {
  const ratt = [['1.1534', '14'], ['1.1535', '10'], ['1.1538', '3'], ['1.1540', '15'], ['1.1543', '19'], ['1.1544', '28'],
    ['1.1547', '23'], ['1.1549', '80'], ['1.1551', '100'], ['1.1552', '9'], ['1.1554', '130'], ['1.1555', '-4'],
    ['1.1557', '6'], ['1.1559', '8']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1534', '-6'], ['1.1535', '-2'], ['1.1538', '-9'], ['1.1540', '60'], ['1.1543', '5'], ['1.1544', '63'],
    ['1.1547', '9'], ['1.1549', '48'], ['1.1551', '70'], ['1.1552', '27'], ['1.1554', '650'], ['1.1555', '4'],
    ['1.1557', '12'], ['1.1559', '11']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  for (const [id, r] of [['1.1553', [6, 32]], ['1.1556', [500, 7000]], ['1.1560', [1.2, 72]]]) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v).replace('.', ','), i), true, id + ' ' + v));
  }
  assert.equal(grade(Q('1.1558'), '1,67', 0), true); assert.equal(grade(Q('1.1558'), '2,67', 1), true);
  assert.equal(grade(Q('1.1558'), '2', 0), false);
});

test('flerval', () => {
  for (const id of ['1.1533', '1.1537', '1.1548', '1.1550']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
  }
});
