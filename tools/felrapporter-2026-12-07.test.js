'use strict';
/* Felrapporter 2026-12-07 09:04. Logg: Uppgiftslabbet agent/FELRAPPORTER_2026-12-07_0904.md
   Rättningen provkördes i webbläsaren: Ma1 2.23 b godkänner −1/3, "- 1/3", −0,33 och −0,333 men inte −0,3 eller −0,34;
   3/4 kräver fortfarande 0,75 och "Svara exakt" stänger av decimalformen. Ma3 3.1229 godkänner bråkknappens
   (2)/(5)x^((5)/(2))+…+C, x^(1/2) och √x, men inte svar utan +C, och visar då "Rätt svar" som formel med en
   påminnelse om +C. */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const las = (fil, namn) => { const c = {window: {}}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', fil), 'utf8'), c); return new Map(c.window[namn].map(u => [u.id, u])); };
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');

test('Ma1 2.90 och 2.23 har facit med rubriker, kontroll och rätt svar', () => {
  const b = las('uppgifterma1.js', 'BANKMA1');
  const u90 = b.get('2.90'), u23 = b.get('2.23');
  assert.doesNotMatch(u90.s, /Steg 1|Först beräknas/);
  assert.equal((u90.s.match(/facit-rubrik/g) || []).length, 5);
  assert.match(u90.s, /4a=12\\quad\\Rightarrow\\quad a=3/);
  assert.equal(u90.rättSvar, 'a=3');
  assert.deepEqual([...u23.rättSvar], [3, '-1/3']);
  for (const s of [u23.s, ...u23.spelDelar.map(d => d.s)]) assert.match(s, /facit-rubrik/);
  assert.doesNotMatch(u23.spelDelar[0].s, /9x|frac\{1\}\{3\}/, 'delfacit a avslöjar inte b');
});

test('Ma2 4.249 och 4.250: det skuggade området är blått som frågan säger', () => {
  const b = las('uppgifterma2.js', 'BANKMA2');
  for (const id of ['4.248', '4.249', '4.250']) {
    const t = b.get(id).t;
    assert.match(t, /blåfärgade området/, id);
    assert.doesNotMatch(t, /#cdeedc|#3a9d6b|#fde3c4|#e08a2c/, id);
    assert.match(t, /stroke="#4fb3e8"/, id);
  }
  assert.match(b.get('4.250').s, /facit-rubrik/);
});

test('Ma3 3.1229: rättSvar i samma form som facit', () => {
  const u = las('uppgiftermato1.js', 'BANKMATO1').get('3.1229');
  assert.equal(u.rättSvar, '2/5*x^(5/2)+2/3*x^(3/2)-4*sqrt(x)+C');
  assert.equal(u.svarFormat, 'primitiva');
});

test('rättningen har bråkdecimaler, minustecken med mellanslag, formelfacit och påminnelse om +C', () => {
  assert.match(html, /function brakDecimalRatt\(anv,facit,t,format\)/);
  assert.match(html, /typeof brakDecimalRatt==="function" && brakDecimalRatt\(anv,facit,t,format\)\) return true;/);
  assert.match(html, /String\(t\?\.kgInstruktion\|\|""\)/, '"Svara exakt." i kgInstruktion stänger av decimalformen');
  assert.match(html, /\.replace\(\/\^\(\[\+-\]\)\\s\+\(\?=\[\\d\.,\(\\\\\]\)\/,"\$1"\)/);
  assert.match(html, /const UTTRYCKSFORMAT=new Set\(\["uttryck","primitiva"/);
  assert.match(html, /Alla primitiva funktioner har en konstant, till exempel \+C\./);
});
