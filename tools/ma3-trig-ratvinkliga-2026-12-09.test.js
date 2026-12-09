'use strict';
/* Ma3c trigonometri i rätvinkliga trianglar, påfyllnad 2026-12-09 (Uppgiftslabbet agent/MA3_TRIG_RATVINKLIGA_2026-12-09.md):
   rätta svar godtas med och utan enhet, exakta uttryck med rötter, vinklar, deluppgifter och flerval; fel nekas. */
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
vm.runInNewContext(fs.readFileSync('uppgiftermato1.js', 'utf8'), b);
const nya = b.window.BANKMATO1.filter((q) => q.tillagd === 'ma3 trig_ratvinkliga 2026-12-09');
const Q = (id) => nya.find((x) => x.id === id);
const grade = (t, v, i = 0) => {
  const many = Array.isArray(t.rättSvar), f = (x) => (many && Array.isArray(x) ? x[i] : x);
  return c.delSvarRatt(v, many ? t.rättSvar[i] : t.rättSvar, f(t.svarEnhet), f(t.tolerans), t, i, f(t.svarFormat));
};
/* nerdamer laddas från CDN i appen; här jämförs uttryck med rötter numeriskt. */
c.algebraisktLika = (a, b) => {
  const js = (s) => String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/√\(/g, 'sqrt(').replace(/√(\d+)/g, 'sqrt($1)')
    .replace(/sqrt/g, 'Q').replace(/(\d)([Q(])/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/\^/g, '**');
  try {
    const f = (s) => Function('Q', 'return ' + js(s))(Math.sqrt);
    return Math.abs(f(a) - f(b)) < 1e-9;
  } catch { return false; }
};

test('32 kort 4.955–4.986', () => {
  assert.equal(nya.length, 32);
  assert.equal(nya[0].id, '4.955');
  assert.equal(nya.at(-1).id, '4.986');
});

test('talsvar, vinklar och exakta uttryck: rätt godtas, fel nekas', () => {
  const ratt = [['4.955', '0,28'], ['4.955', '7/25'], ['4.956', '10,9'], ['4.956', '10,9 cm'], ['4.957', '56,3'], ['4.957', '56,3°'],
    ['4.959', 'sqrt(3)/3'], ['4.959', '1/sqrt(3)'], ['4.960', 'sqrt(2)/2'], ['4.960', '1/sqrt(2)'], ['4.961', '9,5'], ['4.961', '9,5 m'],
    ['4.962', '168,6'], ['4.964', '29,1'], ['4.965', '4*sqrt(2)'], ['4.966', '20,7'], ['4.967', '6,8'], ['4.968', '4,8'], ['4.968', '4,8 km'],
    ['4.969', '12/13'], ['4.970', '67,4'], ['4.971', '2,4'], ['4.972', '10,2'], ['4.973', '24,5'], ['4.974', '3,8'], ['4.975', '15+5*sqrt(3)'],
    ['4.976', '2/sqrt(13)'], ['4.977', '26,6'], ['4.978', '3,4'], ['4.979', '8,9'], ['4.981', '32,8'], ['4.982', '6*sqrt(3)-6'],
    ['4.983', '35,3'], ['4.984', '27,5'], ['4.985', '30-10*sqrt(3)'], ['4.986', '282,1'], ['4.986', '282']];
  for (const [id, v] of ratt) assert.equal(grade(Q(id), v), true, id + ' ' + v);
  const fel = [['4.955', '0,96'], ['4.956', '5,1'], ['4.957', '33,7'], ['4.959', 'sqrt(3)'], ['4.960', 'sqrt(3)/2'], ['4.961', '6,7'],
    ['4.962', '417,2'], ['4.964', '60,9'], ['4.965', '8*sqrt(2)'], ['4.966', '69,3'], ['4.967', '83,2'], ['4.968', '0,3'], ['4.969', '5/12'],
    ['4.970', '22,6'], ['4.971', '3,8'], ['4.972', '39,1'], ['4.973', '32'], ['4.974', '7,1'], ['4.975', '15+sqrt(3)'], ['4.976', '2/3'],
    ['4.977', '63,4'], ['4.978', '86,6'], ['4.979', '17,3'], ['4.981', '14,1'], ['4.982', '6*sqrt(3)'], ['4.983', '45'], ['4.984', '40'],
    ['4.985', '10'], ['4.986', '58,2']];
  for (const [id, v] of fel) assert.equal(grade(Q(id), v), false, id + ' ' + v);
});

test('deluppgifter och flerval', () => {
  const q = Q('4.963');
  ['7,0', '13,2', '46,6'].forEach((x, i) => assert.equal(grade(q, x, i), true, x));
  assert.equal(grade(q, '13,2', 0), false, 'a och b i fel fält');
  assert.equal(q.spelDelning, 'deluppgifter');
  assert.ok(q.spelIntro && q.t.startsWith(q.spelIntro));
  for (const x of nya.filter((y) => y.svarstyp === 'alternativ')) {
    assert.equal(x.alternativ.filter((a) => a.ratt).length, 1, x.id);
    assert.ok(x.alternativ.every((a) => a.ratt || a.kommentar), x.id);
  }
});
