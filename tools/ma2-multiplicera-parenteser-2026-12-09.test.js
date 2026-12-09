'use strict';
// Ma2 multiplicera parenteser (1.1305–1.1336), påfyllnad 2026-12-09 (omgång 19).
// Utvecklade uttryck (förenklat polynom), talsvar, bråk, enhet, ordnade svar och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 multiplicera parenteser 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};
/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i x, y, a och b. */
c.algebraisktLika = (u, v) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/(\d)([a-z(])/g, '$1*$2').replace(/\)\(/g, ')*(')
    .replace(/\)([a-z])/g, ')*$1').replace(/([xyab])\(/g, '$1*(').replace(/([xyab])(?=[xyab])/g, '$1*').replace(/(^|\()-/g, '$10-')
    .replace(/\^\((-?[\d./]+)\)/g, '**($1)').replace(/\^(-?[\d.]+)/g, '**($1)');
  try {
    const f = (s) => Function('x', 'y', 'a', 'b', 'return ' + js(s));
    return [[1.3, 0.7, 2.1, 1.6], [2.4, 1.9, 0.8, 3.2], [-1.7, 2.2, -0.6, 0.9]].every((p) => Math.abs(f(u)(...p) - f(v)(...p)) < 1e-9 * Math.max(1, Math.abs(f(v)(...p))));
  } catch { return false; }
};

test('utvecklade uttryck: rätt godtas, vanliga fel underkänns', () => {
  const ratt = [['1.1305', 'x^2+7x+6'], ['1.1306', 'y^2+3y-40'], ['1.1307', '3x^2+14x+8'], ['1.1308', 'a^2-8a-9'], ['1.1309', '2x^2+11x+5'],
    ['1.1311', '7x+10'], ['1.1312', '-x^2-2x+8'], ['1.1312', '8-2x-x^2'], ['1.1314', '5a^2-3a-2'], ['1.1315', 'x^2+5x+8'],
    ['1.1316', 'x^2+5x-14'], ['1.1317', '6x^2+x-12'], ['1.1318', '-2x^2+6x+8'], ['1.1319', 'x'], ['1.1320', 'x^3-3x^2-10x'],
    ['1.1321', 'x^3-3x^2+x-3'], ['1.1324', 'x^2+x-6'], ['1.1325', '3a^2+5ab-2b^2'], ['1.1326', '5x-5'], ['1.1331', 'x^3-7x-6'],
    ['1.1333', '4x^3-100x^2+600x']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1305', 'x^2+6'], ['1.1306', 'y^2-3y-40'], ['1.1307', '3x^2+7x+8'], ['1.1308', 'a^2-9'], ['1.1309', '2x^2+10x+5'],
    ['1.1311', '7x'], ['1.1312', 'x^2-2x+8'], ['1.1314', '5a^2-7a-2'], ['1.1316', 'x^2-14'], ['1.1317', '6x^2-x-12'],
    ['1.1318', '-2x^2-6x-8'], ['1.1319', '2x+24'], ['1.1320', 'x^3-3x-10'], ['1.1325', '3a^2-2b^2'], ['1.1326', '5x+1'],
    ['1.1331', 'x^3-6'], ['1.1333', '600x-4x^3']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('talsvar, bråk och enhet', () => {
  const ratt = [['1.1313', '12'], ['1.1322', '4'], ['1.1322', 'x=4'], ['1.1323', '5'], ['1.1327', '4/3'], ['1.1328', '-1/8'],
    ['1.1328', '-0,125'], ['1.1329', '1'], ['1.1329', '1 cm²'], ['1.1334', '10'], ['1.1335', '23']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1313', '7'], ['1.1322', '16'], ['1.1323', '-5'], ['1.1327', '3/4'], ['1.1328', '1/8'], ['1.1329', '0'],
    ['1.1334', '-10'], ['1.1335', '24']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('ordnade svar', () => {
  for (const [id, r] of Object.entries({ '1.1330': [4, 3], '1.1332': [5, 3], '1.1336': [2, 3, 8] })) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v), i), true, id + ' ' + v));
    assert.equal(grade(Q(id), String(r[1]), 0), false, id + ' byter plats');
  }
});

test('flerval', () => {
  const q = Q('1.1310');
  assert.equal(q.svarstyp, 'alternativ');
  assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar);
  assert.ok(q.alternativ.every((a) => a.ratt || a.kommentar));
});

test('32 nya kort', () => assert.equal(nya.length, 32));
