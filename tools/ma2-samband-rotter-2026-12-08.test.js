'use strict';
// Ma2 samband mellan rötter och koefficienter (2.1358–2.1389), påfyllnad 2026-12-08.
// Talsvar, ordnade svar p och q, lösningsmängder och ekvationssvar.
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
  'fysikVardesiffrorRatt', 'formelTokens', 'formelLatex']) if (!c[n]) ta(n);
for (const k of ['FORMEL_FN', 'MATTEFUNKTIONER']) { const a = html.indexOf(`const ${k}=`); vm.runInContext(html.slice(a, html.indexOf(';', a) + 1), c); }
vm.runInContext('var delSvarDjup=0', c);
const b = { window: {} };
vm.runInNewContext(fs.readFileSync('uppgifterma2.js', 'utf8'), b);
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 samband rötter 2026-12-08');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};

/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i x (med e^(...) som exp). */
c.algebraisktLika = (a, b) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/e\^\(([^)]*)\)/g, 'E($1)')
    .replace(/(\d)([a-zA-Z(])/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/\^/g, '**').replace(/sqrt/g, 'Math.sqrt');
  /* Ekvationer (som equationsEquivalent i appen): jämför vänsterled minus högerled, upp till en konstant faktor. */
  if (String(a).includes('=') && String(b).includes('=')) {
    const g = (s) => { const [l, r] = String(s).split('='); return Function('x', 'return (' + js(l) + ')-(' + js(r) + ')'); };
    try { const u = g(a), v = g(b), k = u(0.3) / v(0.3);
      return Number.isFinite(k) && k !== 0 && [1.7, -2.2, 4.1].every((t) => Math.abs(u(t) - k * v(t)) < 1e-9); } catch { return false; }
  }
  try {
    const f = (s) => Function('x', 'E', 'return ' + js(s));
    return [0.3, 1.7, -2.2].every((v) => Math.abs(f(a)(v, Math.exp) - f(b)(v, Math.exp)) < 1e-9);
  } catch { return false; }
};


test('talsvar: rätta godtas och fel underkänns', () => {
  const ratt = [['2.1358', '13'], ['2.1359', '-21'], ['2.1364', '-4'], ['2.1365', '12'], ['2.1366', '15'], ['2.1368', '-8'],
    ['2.1372', '5,5'], ['2.1372', '11/2'], ['2.1373', '3'], ['2.1380', '18'], ['2.1381', '30'], ['2.1384', '-1'], ['2.1386', '10']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1358', '-13'], ['2.1359', '21'], ['2.1364', '4'], ['2.1365', '30'], ['2.1366', '28'], ['2.1368', '8'],
    ['2.1372', '11'], ['2.1373', '-3'], ['2.1380', '9'], ['2.1381', '-30'], ['2.1384', '1'], ['2.1386', '20']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade svar p och q', () => {
  const fall = [['2.1361', ['-11', '28']], ['2.1367', ['8', '15']], ['2.1370', ['-4,5', '2']], ['2.1371', ['3', '5']],
    ['2.1375', ['6', '-7']], ['2.1377', ['0', '-5']], ['2.1378', ['4', '3']], ['2.1379', ['-9', '20']], ['2.1383', ['-5', '-6']],
    ['2.1385', ['-10', '12']], ['2.1389', ['-11', '1']]];
  for (const [id, [a, b]] of fall) {
    assert.equal(grade(Q(id), a, 0), true, id); assert.equal(grade(Q(id), b, 1), true, id);
    assert.equal(grade(Q(id), b, 0), false, id + ' omvänd ordning');
  }
  assert.equal(grade(Q('2.1370'), '-9/2', 0), true);
});

test('lösningsmängder', () => {
  for (const id of ['2.1374', '2.1382', '2.1388']) Q(id).rättSvar.forEach((v, i) => {
    assert.equal(grade(Q(id), String(v), i), true, `${id} ${v}`); assert.equal(grade(Q(id), String(v + 1), i), false, `${id} ${v + 1}`);
  });
});

test('ekvationssvar', () => {
  assert.equal(grade(Q('2.1362'), 'x^2+9x+18=0'), true);
  assert.equal(grade(Q('2.1362'), 'x^2-9x+18=0'), false);
  assert.equal(grade(Q('2.1363'), 'x^2-25=0'), true);
  assert.equal(grade(Q('2.1363'), 'x^2+25=0'), false);
});

test('32 nya kort', () => assert.equal(nya.length, 32));
