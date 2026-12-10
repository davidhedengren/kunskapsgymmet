'use strict';
// Ma2 kvadreringsreglerna (1.1337–1.1368), påfyllnad 2026-12-09 (omgång 22).
// Utvecklade polynom, exakta uttryck med rötter, talsvar med och utan enhet, ordnade svar och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 kvadreringsreglerna 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};
/* nerdamer laddas från CDN i appen; här jämförs uttryck numeriskt i några punkter. */
c.algebraisktLika = (u, v) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/√\(/g, 'sqrt(').replace(/√(\d+)/g, 'sqrt($1)')
    .replace(/(\d)(sqrt|[xya]|\()/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/\)([xya])/g, ')*$1').replace(/([xya])(?=[xya(])/g, '$1*')
    .replace(/sqrt/g, 'Math.sqrt').replace(/\^/g, '**');
  try {
    const f = (s) => Function('x', 'y', 'a', 'return ' + js(s));
    return [[0.7, 1.3, 2.1], [2.3, -0.4, 0.9], [-1.9, 1.7, -1.2]].every((p) => Math.abs(f(u)(...p) - f(v)(...p)) < 1e-9);
  } catch { return false; }
};

test('32 nya kort finns', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '1.1337'); assert.equal(nya[31].id, '1.1368');
});

test('utvecklade polynom godkänns, fel mellanterm underkänns', () => {
  const ratt = [['1.1337', 'x^2+18x+81'], ['1.1338', 'a^2-8a+16'], ['1.1339', '4x^2+4x+1'], ['1.1340', 'y^2-10y+25'],
    ['1.1344', 'x^2+4x+4'], ['1.1346', 'x^2-20x+100'], ['1.1347', 'x^2+8x+16'], ['1.1348', '9a^2+6a+1'],
    ['1.1349', 'x^2+x+1/4'], ['1.1350', '4x^2-12xy+9y^2'], ['1.1351', '6x+9'], ['1.1352', '2x^2+2'], ['1.1355', '2x^2+16x+32'],
    ['1.1357', '10x+25'], ['1.1358', 'x^4+6x^2+9']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1337', 'x^2+81'], ['1.1338', 'a^2-8a-16'], ['1.1339', '2x^2+4x+1'], ['1.1346', 'x^2-10x+100'],
    ['1.1352', '2x^2'], ['1.1357', '10x+5']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('exakta uttryck med rötter', () => {
  assert.equal(grade(Q('1.1354'), '6-2sqrt(5)'), true);
  assert.equal(grade(Q('1.1362'), '10+2sqrt(21)'), true);
  assert.equal(grade(Q('1.1354'), '4'), false);
  assert.equal(grade(Q('1.1362'), '10'), false);
});

test('talsvar, enheter och ordnade svar', () => {
  const tal = { '1.1341': '441', '1.1342': '9801', '1.1345': '49', '1.1353': '5', '1.1356': '2304', '1.1360': '53', '1.1361': '4',
    '1.1364': '24', '1.1368': '12' };
  for (const [id, v] of Object.entries(tal)) assert.equal(grade(Q(id), v), true, id);
  assert.equal(grade(Q('1.1341'), '401'), false); assert.equal(grade(Q('1.1360'), '81'), false); assert.equal(grade(Q('1.1368'), '18'), false);
  assert.equal(grade(Q('1.1363'), '13'), true); assert.equal(grade(Q('1.1363'), '13 m'), true); assert.equal(grade(Q('1.1363'), '28'), false);
  assert.equal(grade(Q('1.1366'), '7 dm'), true); assert.equal(grade(Q('1.1366'), '8'), false);
  for (const [id, r] of [['1.1359', [3, -4]], ['1.1365', [-3, 5]], ['1.1367', [13, 14]]]) {
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v), i), true, id + ' ' + v));
  }
  assert.equal(grade(Q('1.1359'), '4', 1), false); assert.equal(grade(Q('1.1365'), '3', 0), false);
});

test('flervalet har ett rätt alternativ med kommentarer på de fel', () => {
  const q = Q('1.1343');
  assert.equal(q.alternativ.filter((a) => a.ratt).length, 1);
  assert.equal(q.alternativ.find((a) => a.ratt).txt.replace(/[^0-9a-z]/g, ""), "12x");
  for (const a of q.alternativ.filter((x) => !x.ratt)) assert.ok(a.kommentar.length > 20);
});
