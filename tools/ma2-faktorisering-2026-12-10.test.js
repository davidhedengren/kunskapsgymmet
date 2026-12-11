'use strict';
// Ma2 faktorisering (1.1433–1.1464), påfyllnad 2026-12-10 (omgång 27).
// Faktoriseringar (formatet kontrolleras; rättningen kräver nerdamer), uttryck, talsvar, lösningsmängder och flerval.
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
const nya = b.window.BANKMA2.filter((q) => q.tillagd === 'ma2 faktorisering 2026-12-10');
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
  assert.equal(nya[0].id, '1.1433'); assert.equal(nya[31].id, '1.1464');
});

/* Faktoriserade svar kräver nerdamer (bara i webbläsaren), så här kontrolleras format och att facit är en produkt. */
test('faktoriseringar har formatet faktoriserat', () => {
  for (const id of ['1.1433', '1.1434', '1.1435', '1.1436', '1.1437', '1.1438', '1.1445', '1.1446', '1.1447', '1.1451', '1.1455',
    '1.1456', '1.1459', '1.1462']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'uttryck', id);
    // Största gemensamma faktor har formatet största_faktor sedan felrapporten 2026-12-11.
    assert.equal(q.svarFormat, id === '1.1435' ? 'största_faktor' : 'faktoriserat', id);
    assert.match(q.rättSvar, /^\d*[a-z]?\(.*\)(\^2|\(.*\))*$/, id);
  }
});

test('längden x + 3 rättas som uttryck', () => {
  assert.equal(grade(Q('1.1443'), 'x+3'), true);
  assert.equal(grade(Q('1.1443'), '3+x'), true);
  assert.equal(grade(Q('1.1443'), 'x+1,5'), false);
});

test('talsvar och lösningsmängder', () => {
  const ratt = [['1.1444', '800'], ['1.1448', '3'], ['1.1453', '76'], ['1.1461', '-3']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['1.1444', '16'], ['1.1448', '-3'], ['1.1453', '100'], ['1.1461', '3']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
  const mangd = { '1.1439': [0, -4], '1.1440': [0, -9], '1.1441': [-10, 10], '1.1449': [0, 5], '1.1452': [0.5, -5], '1.1457': [0, 3],
    '1.1458': [-1, 3], '1.1460': [-2, 1, 2], '1.1463': [-5, 3], '1.1464': [-2, 1, 3] };
  for (const [id, r] of Object.entries(mangd)) {
    assert.equal(Q(id).svarsstruktur, 'mängd', id);
    assert.equal(JSON.stringify(Q(id).rättSvar), JSON.stringify(r), id);
    r.forEach((v, i) => assert.equal(grade(Q(id), String(v).replace('.', ','), i), true, id + ' ' + v));
  }
  assert.equal(grade(Q('1.1450'), '2/3', 1), true); assert.equal(grade(Q('1.1450'), '-2/3', 0), true);
  assert.equal(grade(Q('1.1450'), '1,5', 1), false); assert.equal(grade(Q('1.1452'), '-0,5', 0), false);
});

test('flerval', () => {
  for (const id of ['1.1442', '1.1454']) {
    const q = Q(id);
    assert.equal(q.svarstyp, 'alternativ', id);
    assert.equal(q.alternativ.find((a) => a.ratt).txt, q.rättSvar, id);
    for (const a of q.alternativ.filter((x) => !x.ratt)) assert.ok(a.kommentar.length > 20, id);
  }
});
