'use strict';
// Ma2 rata_linjens_ekvation (1.1369–1.1400), påfyllnad 2026-12-10 (omgång 25).
// Talsvar med och utan enhet, bråk, ekvationssvar y = kx + m, koordinater och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 räta linjen 2026-12-10');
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
  assert.equal(nya[0].id, '1.1369'); assert.equal(nya[31].id, '1.1400');
});

test('talsvar med och utan enhet, decimaler och bråk', () => {
  const ratt = [['1.1369', '-3'], ['1.1372', '9'], ['1.1375', '7'], ['1.1377', '6'], ['1.1380', '2,5'], ['1.1380', '5/2'],
    ['1.1381', '2/3'], ['1.1381', '0,667'], ['1.1384', '180'], ['1.1384', '180 kr'], ['1.1387', '10'], ['1.1388', '8'], ['1.1389', '28'],
    ['1.1391', '0,5'], ['1.1391', '1/2'], ['1.1392', '11'], ['1.1393', '0'], ['1.1394', '12,5'], ['1.1394', '12,5 h'], ['1.1396', '27'],
    ['1.1397', '132'], ['1.1397', '132 min']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1369', '3'], ['1.1372', '-3'], ['1.1375', '3'], ['1.1377', '2'], ['1.1380', '-2,5'], ['1.1381', '1,5'],
    ['1.1384', '24'], ['1.1387', '-2'], ['1.1388', '24'], ['1.1389', '22'], ['1.1391', '-0,5'], ['1.1392', '5'], ['1.1393', '4'],
    ['1.1394', '15'], ['1.1396', '54'], ['1.1397', '110']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ekvationssvar på formen y = kx + m', () => {
  const ratt = [['1.1370', 'y=2x+7'], ['1.1370', 'y = 2x + 7'], ['1.1371', 'y=300x+250'], ['1.1379', 'y=-3x+4'],
    ['1.1382', 'y=-2x+2'], ['1.1383', 'y=2,5x+3'], ['1.1383', 'y=2.5x+3'], ['1.1385', 'y=-0,5x+6'], ['1.1395', 'y=0,5x+4'],
    ['1.1400', 'y=-1,5x+6']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1370', 'y=7x+2'], ['1.1371', 'y=250x+300'], ['1.1379', 'y=3x+4'], ['1.1382', 'y=2x-2'], ['1.1383', 'y=3x+2,5'],
    ['1.1385', 'y=2x+1'], ['1.1395', 'y=2x+4'], ['1.1400', 'y=-1,5x+3']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('koordinater och ordnade svar', () => {
  for (const [id, r] of [['1.1378', [-1, 2]], ['1.1386', [2, 5]], ['1.1398', [1, 2]], ['1.1399', [-7, 1]]]) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v), i), true, id + ' ' + v));
  }
  assert.equal(grade(Q('1.1378'), '2', 0), false); assert.equal(grade(Q('1.1399'), '7', 0), false);
});

test('flervalen har ett rätt alternativ med kommentarer på de fel', () => {
  for (const id of ['1.1373', '1.1374', '1.1376', '1.1390']) {
    const q = Q(id);
    assert.equal(q.alternativ.filter((a) => a.ratt).length, 1, id);
    for (const a of q.alternativ.filter((x) => !x.ratt)) assert.ok(a.kommentar.length > 20, id);
  }
});
