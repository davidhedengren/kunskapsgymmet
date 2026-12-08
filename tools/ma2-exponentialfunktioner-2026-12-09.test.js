'use strict';
// Ma2 exponentialfunktioner (2.1550–2.1581), påfyllnad 2026-12-09.
// Talsvar med enhet och närmevärden, ordnade svar (C och a) och modeller som formelsvar (format uttryck).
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 exponentialfunktioner 2026-12-09');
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
/* Modellerna i t jämförs som funktioner av en variabel. */
const lika0 = c.algebraisktLika;
c.algebraisktLika = (a, b) => lika0(String(a).replace(/t/g, 'x'), String(b).replace(/t/g, 'x'));

test('formelsvar: likvärdiga skrivsätt godtas, fel faktor underkänns', () => {
  for (const v of ['400*1,05^t', '400*1.05^t']) assert.equal(grade(Q('2.1557'), v), true, '2.1557 ' + v);
  for (const v of ['400*0,95^t', '400*1,5^t', '400+1,05^t']) assert.equal(grade(Q('2.1557'), v), false, '2.1557 ' + v);
  for (const v of ['f(x)=8*1,25^x', '8*1,25^x']) assert.equal(grade(Q('2.1563'), v), true, '2.1563 ' + v);
  assert.equal(grade(Q('2.1563'), '10*1,25^x'), false);
  for (const v of ['2000*0,9^t', '2000*0.9^t']) assert.equal(grade(Q('2.1567'), v), true, '2.1567 ' + v);
  assert.equal(grade(Q('2.1567'), '2000*0,1^t'), false);
});

/* 2.1562 och 2.1570 har toleransen 0,5, så att avrundade tal med mellanslag (13 916) också godtas. */
test('talsvar med och utan enhet, och korrekt avrundade närmevärden', () => {
  const ratt = [['2.1550', '1,12'], ['2.1551', '0,7'], ['2.1551', '0,70'], ['2.1553', '7'], ['2.1553', '7 %'], ['2.1555', '960 kr'],
    ['2.1556', '0,75'], ['2.1559', '1,25'], ['2.1562', '13916'], ['2.1562', '13 916 kr'], ['2.1564', '21 %'], ['2.1566', '25 mg'],
    ['2.1568', '36000'], ['2.1569', '1,5'], ['2.1570', '54855'], ['2.1570', '54 855'], ['2.1571', '450'], ['2.1573', '2,2'], ['2.1573', '2,21 %'],
    ['2.1574', '10'], ['2.1575', '10,6'], ['2.1575', '10,6 g'], ['2.1576', '9'], ['2.1577', '14,9'], ['2.1577', '14,87 %'],
    ['2.1578', '1500'], ['2.1579', '1,9'], ['2.1579', '1,87 %'], ['2.1581', '244 mg']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1550', '12'], ['2.1551', '0,3'], ['2.1553', '93'], ['2.1562', '13800'], ['2.1564', '20'], ['2.1566', '50'],
    ['2.1569', '2,25'], ['2.1571', '432'], ['2.1573', '2,5'], ['2.1574', '9'], ['2.1575', '7,5'], ['2.1576', '6'],
    ['2.1577', '20'], ['2.1578', '1250'], ['2.1579', '-12'], ['2.1581', '300']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade svar: C och a i rätt fält', () => {
  for (const [id, r] of [['2.1572', ['8', '1,5']], ['2.1580', ['18', '1,5']]]) {
    r.forEach((v, i) => assert.equal(grade(Q(id), v, i), true, id + ' ' + v));
    assert.equal(grade(Q(id), r[1], 0), false, id + ' omkastat');
  }
});

test('32 nya kort', () => assert.equal(nya.length, 32));
