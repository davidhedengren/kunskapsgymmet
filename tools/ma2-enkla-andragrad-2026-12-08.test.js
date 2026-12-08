'use strict';
// Ma2 enkla andragradsekvationer (2.1486–2.1517), påfyllnad 2026-12-08.
// Lösningsmängder, exakta rötter (sqrt och √) och närmevärden, talsvar med enhet.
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
  'fysikVardesiffrorRatt', 'formelTokens', 'formelLatex', 'splitEquation', 'normalizeAnswer']) if (!c[n]) ta(n);
for (const k of ['FORMEL_FN', 'MATTEFUNKTIONER']) { const a = html.indexOf(`const ${k}=`); vm.runInContext(html.slice(a, html.indexOf(';', a) + 1), c); }
vm.runInContext('var delSvarDjup=0', c);
const b = { window: {} };
vm.runInNewContext(fs.readFileSync('uppgifterma2.js', 'utf8'), b);
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 enkla andragrad 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i x. */
c.algebraisktLika = (a, b) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/^(f\(x\)|y)=/, '').replace(/,/g, '.').replace(/-\(/g, '-1*(')
    .replace(/(\d)([a-zA-Z(])/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/\)x/g, ')*x').replace(/(^|\()-/g, '$10-').replace(/\^/g, '**');
  try {
    const f = (s) => Function('x', 'return ' + js(s));
    return [0.3, 1.7, -2.2].every((v) => Math.abs(f(a)(v) - f(b)(v)) < 1e-9);
  } catch { return false; }
};

test('lösningsmängder: alla rötter godtas i valfri ordning, fel underkänns', () => {
  for (const q of nya.filter((x) => x.svarsstruktur === 'mängd')) {
    q.rättSvar.forEach((v, i) => {
      assert.equal(grade(q, String(v).replace('.', ','), i), true, `${q.id} ${v}`);
      assert.equal(grade(q, String(v + 1), i), false, `${q.id} ${v + 1}`);
    });
  }
  // en negativ rot där en positiv efterfrågas underkänns
  assert.equal(grade(Q('2.1486'), '-8', 1), false);
});

test('exakta rötter och närmevärden', () => {
  for (const v of ['sqrt(7)', '√7', '2,65', '2,6458']) assert.equal(grade(Q('2.1501'), v, 1), true, '2.1501 ' + v);
  for (const v of ['-sqrt(7)', '-√7', '-2,65']) assert.equal(grade(Q('2.1501'), v, 0), true, '2.1501 ' + v);
  assert.equal(grade(Q('2.1501'), '7', 1), false);
  for (const v of ['5+sqrt(2)', '5+√2', '6,41']) assert.equal(grade(Q('2.1507'), v, 1), true, '2.1507 ' + v);
  for (const v of ['5-sqrt(2)', '3,59']) assert.equal(grade(Q('2.1507'), v, 0), true, '2.1507 ' + v);
  for (const v of ['sqrt(20)', '2sqrt(5)', '2√5', '4,47', '4,5']) assert.equal(grade(Q('2.1510'), v), true, '2.1510 ' + v);
  assert.equal(grade(Q('2.1510'), '20'), false);
});

test('talsvar med och utan enhet', () => {
  const ratt = [['2.1494', '4'], ['2.1494', 'x=4'], ['2.1495', '7'], ['2.1495', '7 cm'], ['2.1505', '12 cm'], ['2.1506', '2 s'],
    ['2.1509', '9 dm'], ['2.1511', '-1'], ['2.1512', '20 %'], ['2.1512', '20'], ['2.1515', '3 cm']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1494', '-4'], ['2.1495', '-7'], ['2.1505', '144'], ['2.1506', '4'], ['2.1509', '11'], ['2.1511', '5'],
    ['2.1512', '80'], ['2.1515', '-1']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('32 nya kort', () => assert.equal(nya.length, 32));
