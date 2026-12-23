// Felrapporter 2026-12-14 08:04: Fy1 8.133, 6.105, 8.963 och Ma2 4.239 b.
// Se agent/FELRAPPORTER_2026-12-14_0804.md och tools/sprak/felrapporter_2026-12-14_0804.py.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rot = path.join(__dirname, '..');
const bank = fil => {
  const c = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(rot, fil), 'utf8'), c);
  const B = Object.values(c.window).find(v => Array.isArray(v));
  return id => B.find(q => q.id === id);
};
const text = s => String(s ?? '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const Fy1 = bank('uppgifter.js');

test('8.133: delkort a säger att det gäller R₂ och R₃, facit oförändrat', () => {
  const q = Fy1('8.133');
  assert.equal(JSON.stringify(q.rättSvar), '[50,100,6]');
  assert.match(text(q.spelDelar[0].fraga), /^Bestäm ersättningsresistansen för de parallellkopplade resistorerna R₂ och R₃\.$/);
  assert.match(text(q.spelDelar[0].t), /R₂ och R₃\.$/);
  assert.match(text(q.t), /Bestäm ersättningsresistansen för de parallellkopplade resistorerna R₂ och R₃\./);
  assert.match(text(q.spelDelar[2].fraga), /Strömmen genom R₁ är 0,12 A\. Bestäm spänningen över R₁\./);
  for (const d of q.spelDelar) assert.ok(d.t.startsWith(q.spelIntro));
});

test('6.105: lufttrycket förklaras i frågan och facit följer mallen', () => {
  const q = Fy1('6.105');
  assert.match(text(q.t), /^Vid vattenytan är trycket lika med lufttrycket\. På ett visst djup är trycket 700 kPa högre än så\./);
  assert.doesNotMatch(q.t, /998|densitet/);
  assert.match(q.s, /facit-steglista/);
  assert.match(q.s, /facit-rubrik">Vätsketryck: \\\(\\Delta p=\\rho gh\\\)/);
  assert.match(q.s, /Lufttrycket verkar både vid ytan och på djupet/);
  assert.ok(Math.abs(q.rättSvar - 700000 / (998 * 9.82)) < 1e-9);
});

test('8.963: 20 mA är utsatt på strömaxeln', () => {
  const q = Fy1('8.963');
  assert.match(q.t, /<text x="42\.0" y="216\.4"[^>]*>20<\/text>/);
  assert.match(q.t, /y1="212\.4" x2="128\.4" y2="212\.4"[^>]*stroke-dasharray/);
  assert.equal(q.rättSvar, 46);
});

test('Ma2 4.239 b: delfacit nämner ingen rubrik, huvuduppgiften har kvar den', () => {
  const q = bank('uppgifterma2.js')('4.239');
  const d = q.spelDelar[1];
  assert.doesNotMatch(text(d.t), /rubrik/i);
  assert.doesNotMatch(text(d.s), /rubrik/i);
  assert.match(d.s, /=23\\\]/);
  assert.match(d.s, /Svar:<\/strong> 23 min\./);
  assert.match(q.t, /rubrik lyder/);
  assert.equal(JSON.stringify(q.rättSvar), '[[28,47],23]');
});
