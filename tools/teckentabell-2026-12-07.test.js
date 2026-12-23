'use strict';
/* Svarsformatet teckentabell (2026-12-07): eleven fyller i teckenschemat för f′(x) och f(x) genom att trycka i rutorna
   (+/− och 0, ↗/↘ och max/min/terrass) och ibland x-värdena själv. Rättningen ger en del per ifylld rad. */
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), vm = require('vm');
const html = fs.readFileSync('index.html', 'utf8'), c = vm.createContext({ state: {} });
vm.runInContext(html.slice(html.indexOf('const SI_PREFIX='), html.indexOf('\nfunction numerisktSvar(')), c);
const ta = (n) => { const a = html.indexOf(`function ${n}(`); assert.ok(a >= 0, n); vm.runInContext(html.slice(a, html.indexOf('\n}', a) + 2), c); };
for (const name of ['ENHETSBASER', 'ENHETSORD']) { const a = html.indexOf('const ' + name + '='); vm.runInContext(html.slice(a, html.indexOf('\n', a)), c); }
for (const n of ['raknTolka', 'normalizeDecimalComma', 'explicitMultiplikation', 'isPureNumberExpression', 'numericValue', 'tillNerdamer',
  'normalizeMathInput', 'latexToPlain', 'utanEnhet', 'stadaSvar', 'enhetMedOrd', 'skrivetMattal', 'arEnhetsord', 'delaEnhet', 'talAv']) ta(n);
let i = html.indexOf('const TECKEN_VAL='); vm.runInContext(html.slice(i, html.indexOf('\n', i)), c);
for (const n of ['arTecken', 'teckenNorm', 'teckenVal', 'teckenXTal', 'teckenRatta']) ta(n);

const kort = (xFyll) => ({
  id: 't1', svarstyp: 'teckentabell',
  teckentabell: { x: ['-1', '3'], xFyll, xVarde: [-1, 3], rader: [
    { etikett: "f'(x)", typ: 'tecken', ratt: ['+', '0', '−', '0', '+'] },
    { etikett: 'f(x)', typ: 'forlopp', ratt: ['↗', 'max', '↘', 'min', '↗'] }] },
});
const fyll = (rader, x) => { const sv = {}; rader.forEach((r, ri) => r.forEach((v, k) => { sv[ri + '-' + k] = v; })); (x || []).forEach((v, k) => { sv['x' + k] = v; }); return sv; };

test('arTecken känner igen formatet och teckenVal växlar rätt värden', () => {
  assert.equal(c.arTecken(kort(false)), true);
  assert.equal(c.arTecken({ svarstyp: 'alternativ' }), false);
  assert.deepEqual([...c.teckenVal({ typ: 'tecken' }, 0)], ['+', '−']);
  assert.deepEqual([...c.teckenVal({ typ: 'tecken' }, 1)], ['0', '+', '−']);
  assert.deepEqual([...c.teckenVal({ typ: 'forlopp' }, 3)], ['max', 'min', 'terrass']);
  assert.equal(c.teckenNorm('-'), c.teckenNorm('−'));
});

test('hela tabellen rätt ger två rätta delar, ett fel i f-raden ger [true,false]', () => {
  const t = kort(false);
  const r = c.teckenRatta(t, fyll([['+', '0', '−', '0', '+'], ['↗', 'max', '↘', 'min', '↗']]));
  assert.deepEqual([...r.delar], [true, true]);
  const r2 = c.teckenRatta(t, fyll([['+', '0', '-', '0', '+'], ['↗', 'min', '↘', 'min', '↗']]));
  assert.deepEqual([...r2.delar], [true, false]);
  assert.equal(r2.celler['1-1'], false);
  assert.equal(Object.values(r2.celler).filter((v) => !v).length, 1);
});

test('given rad rättas inte; x-raden rättas med decimalkomma', () => {
  const t = kort(true); t.teckentabell.rader[0].given = true;
  const r = c.teckenRatta(t, fyll([[], ['↗', 'max', '↘', 'min', '↗']], ['−1', '3,0']));
  assert.deepEqual([...r.delar], [true, true]);
  const r2 = c.teckenRatta(t, fyll([[], ['↗', 'max', '↘', 'min', '↗']], ['3', '-1']));
  assert.deepEqual([...r2.delar], [false, true]);
});

test('banken: alla teckentabellkort är hela och konsekventa', () => {
  const b = { window: {} };
  vm.runInNewContext(fs.readFileSync('uppgiftermato1.js', 'utf8'), b);
  const kortlista = b.window.BANKMATO1.filter((q) => q.svarstyp === 'teckentabell');
  for (const q of kortlista) {
    const T = q.teckentabell, n = T.x.length;
    assert.ok(c.arTecken(q), q.id);
    assert.ok(T.rader.some((r) => !r.given), q.id);
    if (T.xFyll) { assert.equal(T.xVarde.length, n, q.id); for (let k = 1; k < n; k++) assert.ok(T.xVarde[k] > T.xVarde[k - 1], q.id); }
    for (const r of T.rader) {
      assert.equal(r.ratt.length, 2 * n + 1, q.id);
      r.ratt.forEach((v, k) => assert.ok(c.teckenVal(r, k).map(c.teckenNorm).includes(c.teckenNorm(v)), `${q.id} ${r.etikett} ${k} ${v}`));
    }
    // facit rättar sig självt som helt rätt
    const sv = {}; T.rader.forEach((r, ri) => r.ratt.forEach((v, k) => { sv[ri + '-' + k] = v; })); (T.xVarde || []).forEach((v, k) => { sv['x' + k] = String(v); });
    assert.ok(c.teckenRatta(q, sv).delar.every(Boolean), q.id);
  }
});

/* Max och min 2026-12-07 (Uppgiftslabbet agent/MAXMIN_2026-12-07.md): 3.1324–3.1347 rättas som vanliga tal- och
   koordinatsvar. Koordinater och största/minsta värde är ordnade svar. */
test('max och min: rätt godtas, fel nekas', () => {
  const ladda2 = (fil, namn) => { const b = { window: {} }; vm.runInNewContext(fs.readFileSync(fil, 'utf8'), b); return b.window[namn]; };
  for (const n of ['rotListor', 'rotVarde', 'helTalvarde', 'normaliseraGrundpotens', 'rotListaRatt', 'formatRatt', 'enhetsJamforelse',
    'rentNumerisktSvar', 'hogerled', 'naraNog', 'numerisktSvar', 'friAvrundningRatt', 'metadataForDel', 'expandGameTask', 'faltVarde',
    'faltFlagga', 'svarsPlan', 'arLatexSvar', 'latexElevsvar', 'delSvarRatt', 'delSvarRattBas', 'fysikVardesiffror',
    'fysikVardesiffrorRatt', 'formelTokens', 'formelLatex']) { if (!c[n]) ta(n); }
  if (!c.FORMEL_FN) { const a = html.indexOf('const FORMEL_FN='); vm.runInContext(html.slice(a, html.indexOf(';', a) + 1), c); }
  if (!c.MATTEFUNKTIONER) { const a = html.indexOf('const MATTEFUNKTIONER='); vm.runInContext(html.slice(a, html.indexOf(';', a) + 1), c); }
  const MA3 = ladda2('uppgiftermato1.js', 'BANKMATO1');
  const Q = (id) => MA3.find((x) => x.id === id && x.tillagd === 'max och min 2026-12-07');
  const grade = (t, v, i = 0) => {
    const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
    return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
  };
  for (const [id, v, i] of [['3.1324', '-1', 0], ['3.1324', '3', 1], ['3.1329', '1,5', 0], ['3.1329', '-1,6875', 1], ['3.1329', '-27/16', 1],
    ['3.1330', '8', 0], ['3.1330', '-1', 1], ['3.1331', '68', 0], ['3.1332', '-5', 0], ['3.1335', '-4', 0], ['3.1335', '5', 1],
    ['3.1337', '25', 0], ['3.1337', '25 varor', 0], ['3.1338', '1,5 s', 0], ['3.1339', '22', 0], ['3.1339', '22 °C', 0], ['3.1340', '9800', 0],
    ['3.1340', '9 800 kr', 0], ['3.1341', '32', 0], ['3.1342', '5 cm', 0], ['3.1343', '15', 0], ['3.1344', '2', 0], ['3.1345', '18 W', 0],
    ['3.1346', '75 kr', 0], ['3.1347', '4,5', 0]]) assert.equal(grade(Q(id), v, i), true, id + ' ' + v);
  for (const [id, v, i] of [['3.1324', '1', 0], ['3.1324', '-1', 1], ['3.1329', '0', 0], ['3.1330', '5', 0], ['3.1330', '2', 1],
    ['3.1331', '4', 0], ['3.1333', '0', 0], ['3.1334', '9', 1], ['3.1335', '0', 0], ['3.1336', '3', 0], ['3.1336', '-4', 1],
    ['3.1338', '20', 0], ['3.1339', '6', 0], ['3.1340', '160', 0], ['3.1341', '2', 0], ['3.1343', '450', 0], ['3.1344', '6', 0],
    ['3.1345', '3', 0], ['3.1347', '1,5', 0]]) assert.equal(grade(Q(id), v, i), false, id + ' ' + v);
});

test('x-värden: heltal, decimaltal och bråk godtas, men ”1/3” läses inte som 1', () => {
  for (const [s, v] of [['1/3', 1 / 3], ['-4/3', -4 / 3], ['−2', -2], ['0,5', 0.5], ['x=3', 3], ['(2/3)', 2 / 3], [' 7 ', 7]]) assert.ok(Math.abs(c.teckenXTal(s) - v) < 1e-12, s);
  for (const s of ['1/3x', 'ln2', '', 'tre', '1/']) assert.ok(Number.isNaN(c.teckenXTal(s)), s);
  const t = { teckentabell: { x: ['\frac{1}{3}'], xFyll: true, xVarde: [1 / 3], rader: [{ etikett: "f'(x)", typ: 'tecken', ratt: ['+', '0', '−'] }] } };
  const sv = { x0: '1/3', '0-0': '+', '0-1': '0', '0-2': '−' };
  assert.equal(JSON.stringify(c.teckenRatta(t, sv).delar), '[true,true]');
  assert.equal(JSON.stringify(c.teckenRatta({ teckentabell: { ...t.teckentabell, xVarde: [1] } }, sv).delar), '[false,true]');
});
