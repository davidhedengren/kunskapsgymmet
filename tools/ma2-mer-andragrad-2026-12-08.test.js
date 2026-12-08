'use strict';
// Ma2 mer om andragradsekvationer (2.1518–2.1549), påfyllnad 2026-12-08.
// Talsvar, ordnade svar med enhet, lösningsmängder och olikheter (format intervall).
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
  'fysikVardesiffrorRatt', 'formelTokens', 'formelLatex', 'splitEquation', 'normalizeAnswer', 'talLika', 'intervallAv', 'sammaIntervall', 'textNyckel', 'olikhetsDelar']) if (!c[n]) ta(n);
for (const k of ['FORMEL_FN', 'MATTEFUNKTIONER', 'SPEGLA']) { const a = html.indexOf(`const ${k}=`); vm.runInContext(html.slice(a, html.indexOf(';', a) + 1), c); }
vm.runInContext('var delSvarDjup=0', c);
const b = { window: {} };
vm.runInNewContext(fs.readFileSync('uppgifterma2.js', 'utf8'), b);
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 mer andragrad 2026-12-08');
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
  assert.equal(grade(Q('2.1527'), '0', 1), true);
  assert.equal(grade(Q('2.1542'), '2', 0), false, '2.1542: t-värdet 2 är inte x');
});

test('ordnade svar med enhet', () => {
  for (const [id, i, v] of [['2.1534', 0, '5'], ['2.1534', 1, '8 m'], ['2.1535', 0, '2 m'], ['2.1535', 1, '6']])
    assert.equal(grade(Q(id), v, i), true, id + ' ' + v);
  for (const [id, i, v] of [['2.1534', 0, '8'], ['2.1535', 1, '2']]) assert.equal(grade(Q(id), v, i), false, id + ' ' + v);
});

test('olikheter: rätt intervall godtas, fel riktning och fel gräns underkänns', () => {
  for (const v of ['k<4', 'k < 4', '4>k']) assert.equal(grade(Q('2.1540'), v), true, '2.1540 ' + v);
  for (const v of ['k>4', 'k<=4', 'k<2']) assert.equal(grade(Q('2.1540'), v), false, '2.1540 ' + v);
  for (const v of ['-6<k<6', '-6 < k < 6']) assert.equal(grade(Q('2.1546'), v), true, '2.1546 ' + v);
  for (const v of ['k<6', '-6<=k<=6', '0<k<6']) assert.equal(grade(Q('2.1546'), v), false, '2.1546 ' + v);
});

test('talsvar', () => {
  const ratt = [['2.1520', '4'], ['2.1521', '-2'], ['2.1522', '6'], ['2.1530', '36'], ['2.1536', '8'], ['2.1539', '7'],
    ['2.1543', '-1'], ['2.1548', '18'], ['2.1549', '12']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1520', '2'], ['2.1521', '2'], ['2.1530', '6'], ['2.1536', '-8'], ['2.1539', '3'], ['2.1543', '1'],
    ['2.1548', '9'], ['2.1549', '3']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('32 nya kort', () => assert.equal(nya.length, 32));
