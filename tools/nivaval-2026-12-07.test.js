'use strict';
/* Nivåval (användarbeslut 2026-12-07): ”har man nått en viss nivå kan man få välja att träna mer på den nivån.
   I grunden ska det vara adaptivt, men många elever säger att det är svårt att komma tillbaka till nivå 5,
   eftersom de lätt gör slarvfel eller skriver i fel format.”
   Provkört i webbläsaren med en gästprofil i Ma2: Punktträna visar Välj nivå med Nivå 1–5 när nivå 5 är upplåst
   i kortet, Nivå 1–3 när ett rätt svar på nivå 3 finns i historiken, och ingenting när bara nivå 1 är upplåst.
   Nivå 5 ger ett pass där 40 val i rad alla är nivå 5, kedjan 3.2174 börjar på b) (nivå 5) och raden ryms i 375 px. */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');

function ladda(cp, uppgifter) {
  const c = vm.createContext({ NIVAER: ['1', '2', '3', '4', '5'], ensureCourseProfile: () => cp, availableTasks: () => uppgifter,
    levelOf: (t) => String(t.traningsniva), nivaForId: (id) => String(uppgifter.find((t) => t.id === id)?.traningsniva) });
  for (const n of ['nivaUpplastOmrade', 'noteraNivaUpplast', 'kortetsValbaraNivaer']) {
    const a = html.indexOf(`function ${n}(`);
    assert.ok(a > 0, n);
    vm.runInContext(html.slice(a, html.indexOf('\n}', a) + 2), c);
  }
  return c;
}
const U = [
  { id: 'a1', omr: 'A', traningsniva: 1 }, { id: 'a3', omr: 'A', traningsniva: 3 }, { id: 'a5', omr: 'A', traningsniva: 5 },
  { id: 'b2', omr: 'B', traningsniva: 2 }, { id: 'b4', omr: 'B', traningsniva: 4 },
];

test('Upplåst nivå: rätt svar eller öppnad nivå höjer, fel svar och slarvfel sänker aldrig', () => {
  const cp = { history: [] }, c = ladda(cp, U);
  assert.equal(c.nivaUpplastOmrade('A'), 1);
  c.noteraNivaUpplast('A', null, '3', true);
  assert.equal(c.nivaUpplastOmrade('A'), 3);
  c.noteraNivaUpplast('A', null, '5', false);
  assert.equal(c.nivaUpplastOmrade('A'), 3, 'fel svar på nivå 5 låser inte upp');
  c.noteraNivaUpplast('A', { oppen: { 1: true, 2: true, 3: true, 4: true, 5: false } }, '2', false);
  assert.equal(c.nivaUpplastOmrade('A'), 4, 'tränaren har öppnat nivå 4');
  c.noteraNivaUpplast('A', { oppen: { 1: true } }, '1', false);
  assert.equal(c.nivaUpplastOmrade('A'), 4, 'nivån sjunker inte');
});

test('Äldre profiler: upplåst nivå hämtas ur nivaOppnad och rätta svar i historiken', () => {
  const cp = { nivaOppnad: { B: ['2', '4'] }, history: [{ id: 'a5', area: 'A', ok: true }, { id: 'b4', area: 'B', ok: false }] };
  const c = ladda(cp, U);
  assert.equal(c.nivaUpplastOmrade('A'), 5);
  assert.equal(c.nivaUpplastOmrade('B'), 4);
});

test('Valbara nivåer i ett kort: nivåer som finns i kortets områden upp till den högsta upplåsta', () => {
  const cp = { nivaUpplast: { A: 3 }, history: [] }, c = ladda(cp, U);
  assert.equal(c.kortetsValbaraNivaer({ omr: ['A'] }).join(), '1,3');
  assert.equal(c.kortetsValbaraNivaer({ omr: ['A', 'B'] }).join(), '1,2,3');
  assert.equal(c.kortetsValbaraNivaer({ omr: ['B'] }).join(), '', 'inget upplåst i B: nivå 2 och 4 ligger över nivå 1');
});

test('Gränssnitt och pass: Välj nivå i Punktträna, startCardLevel, inga löften om enklare uppgifter, kedjan börjar på vald nivå', () => {
  assert.match(html, /<span class="dellbl">Välj nivå<\/span>/);
  assert.match(html, /return nv\.length>1 \?/);
  assert.match(html, /onclick="startCardLevel\('\$\{esc\(k\.key\)\}','\$\{L\}'\)" aria-label="Träna nivå \$\{L\}">Nivå \$\{L\}<\/button>/);
  assert.match(html, /if\(!state\.noXp\) noteraNivaUpplast\(t\.omr,nivaEfter,niva,correct,cp\);/);
  assert.match(html, /if\(efter\.kampar && efter\.kampar!==fore\.kampar && !ggForslag && !egenNiva\)/);
  assert.match(html, /const golv=Math\.min\(\.\.\.\[\]\.concat\(state\.focusNiva\)\.map\(Number\)\);\s+while\(start<vald && levelNumber\(delar\[start\]\.task\)<golv\) start\+\+;/);
  // Passet på vald nivå finns sedan tidigare: uppåt-regeln är avstängd och poolen filtreras på nivån.
  assert.match(html, /if\(state\.prov \|\| state\.focusNiva \|\| state\.passTyp==="teknik"\) return null;/);
  assert.match(html, /const pa=pool\.filter\(t=>vill\.includes\(levelOf\(t\)\)\);/);
});
