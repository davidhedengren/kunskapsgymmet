'use strict';
// Ma3c numerisk derivering (2.1826–2.1857), andra påfyllnaden 2026-12-10 (omgång 49).
// Talsvar och svar i flera delar rättas med appens rättning; flerval kontrolleras.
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
vm.runInNewContext(fs.readFileSync('uppgiftermato1.js', 'utf8'), b);
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 numerisk derivering 2 2026-12-10');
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
  assert.equal(nya[0].id, '2.1826'); assert.equal(nya[31].id, '2.1857');
});

test('talsvar rättas, även med enhet och decimalkomma', () => {
  const ratt = [['2.1826', '1,8'], ['2.1827', '8,1'], ['2.1828', '7'], ['2.1828', '7 m/s'], ['2.1829', '5,9'], ['2.1830', '12'],
    ['2.1831', '1,2'], ['2.1832', '0,5'], ['2.1832', '1/2'], ['2.1833', '-3'], ['2.1834', '26'], ['2.1835', '-1,6'],
    ['2.1836', '0,125'], ['2.1838', '5,55'], ['2.1838', '5,545'], ['2.1839', '0,31'], ['2.1840', '0,43'], ['2.1841', '1,41'],
    ['2.1842', '-3,99'], ['2.1843', '-2,5'], ['2.1845', '0'], ['2.1846', '46'], ['2.1846', '46 kr'], ['2.1847', '79'], /* 2026-12-17: 2000·1,03^t och 1,5^x i stället för e */
    ['2.1848', '0,1'], ['2.1849', '4,48'], ['2.1850', '-0,47'], ['2.1852', '393'], ['2.1855', '6,77'], ['2.1856', '0,2']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['2.1826', '0,36'], ['2.1827', '0,81'], ['2.1828', '1,4'], ['2.1829', '0,59'], ['2.1830', '0,24'], ['2.1831', '15'],
    ['2.1832', '2'], ['2.1833', '8'], ['2.1834', '5,2'], ['2.1835', '-3,2'], ['2.1836', '2'], ['2.1838', '8'],
    ['2.1839', '3,31'], ['2.1840', '2,25'], ['2.1841', '-4,66'], ['2.1842', '24,6'], ['2.1843', '3'], ['2.1845', '1'],
    ['2.1846', '30'], ['2.1847', '2700'], ['2.1848', '0,01'], ['2.1849', '1,65'], ['2.1850', '2'], ['2.1852', '386'],
    ['2.1855', '4'], ['2.1856', '0,04']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('svar i flera delar och flerval', () => {
  for (const [id, r, fel] of [['2.1844', ['8,6', '7,8'], ['7,8', '8,6']], ['2.1853', ['2', '3'], ['3', '2']],
    ['2.1854', ['19', '-5'], ['4,48', '4']], ['2.1857', ['11', '3'], ['14', '9']]]) {
    r.forEach((v, i) => assert.equal(grade(Q(id), v, i), true, id + ' ' + v));
    fel.forEach((v, i) => assert.equal(grade(Q(id), v, i), false, id + ' fel ' + v));
  }
  assert.equal(Q('2.1851').svarsstruktur, 'mängd');
  const q = Q('2.1837');
  assert.equal(q.svarstyp, 'alternativ');
  assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar);
  assert.equal(q.alternativ[0].ratt, false);
});
