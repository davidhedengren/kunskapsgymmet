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
for (const n of ['arTecken', 'teckenNorm', 'teckenVal', 'teckenRatta']) ta(n);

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
