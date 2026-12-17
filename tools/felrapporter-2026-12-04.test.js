'use strict';
/* Felrapporter 2026-12-04 08:23. Logg: Uppgiftslabbet agent/FELRAPPORTER_2026-12-04_0823.md
   Rättningen provkördes också i webbläsaren: lgx^2 och lgx² godkänns, 2lgx och lgx+1 inte;
   SACDG godkänns, SADG och SACDGH inte. Kedjan behåller figuren i 46 Fy1- och 2 Ma2-delkort. */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const las = (fil, namn) => { const c = {window: {}}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', fil), 'utf8'), c); return new Map(c.window[namn].map(u => [u.id, u])); };
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');

test('Ma2 1.940 säger vad x och y står för', () => {
  const u = las('uppgifterma2.js', 'BANKMA2').get('1.940');
  assert.match(u.t, /Låt \\\(x\\\) vara det större talet och \\\(y\\\) det mindre/);
  assert.equal(u.alternativ.find(a => a.ratt).txt, 'x + y = 15 och x = 2y');
});

test('Fy1 8.158: alla delkort börjar med samma inledning och diagram', () => {
  const u = las('uppgifter.js', 'BANK').get('8.158');
  assert.match(u.spelIntro, /<svg/);
  for (const d of u.spelDelar) assert.ok(d.t.startsWith(u.spelIntro), d.etikett);
  assert.match(u.spelDelar[1].t, /Vid strömmen 30 mA ligger spänningen 3,0 V över resistorn\. Bestäm resistansen\./);
});

test('rättningen och kedjan har de nya reglerna', () => {
  assert.match(html, /const utanParentes=String\(hogerled\(anv\)\)\.trim\(\)\.match\(/);
  assert.match(html, /Noder med en bokstav får skrivas utan skiljetecken/);
  // 5fed25e (2026-12-04): varje del behåller hela sitt innehåll efter inledningen, så figurer kan inte försvinna.
  assert.match(html, /const delar=listor\.map\(l=>l\.slice\(k\)\.join\(""\)\);/);
});
