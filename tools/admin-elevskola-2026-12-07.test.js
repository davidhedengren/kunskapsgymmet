'use strict';
/* Admin sätter elevens skola (2026-12-07). En elev som bara valt klass på topplistan syntes inte i lärarens
   elevlista (kg_lar_elevlista visar elever på lärarens skola eller i lärarens grupper), och bara eleven själv
   kunde välja skola. Klassvyn i adminpanelen har nu en skolväljare per elev.
   Provkört i webbläsaren med en ersatt kgAdminRpc: skolväljaren visas för elever men inte för lärare, valet
   anropar kg_admin_satt_elevskola, sökningen träffar skolnamn, klassvyn fungerar innan SQL-filen är körd,
   och raden ryms i 375 px bredd. */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const sql = fs.readFileSync(path.join(__dirname, '../sql/2026-12-07-admin-elevskola.sql'), 'utf8');

test('SQL: bara admin, inga lärarkonton, okänd skola avvisas och null tar bort', () => {
  for (const f of ['kg_admin_elevskolor', 'kg_admin_satt_elevskola']) {
    const i = sql.indexOf(`FUNCTION public.${f}(`);
    assert.ok(i > 0, f);
    assert.match(sql.slice(i, sql.indexOf('end $function$', i)), /if not coalesce\(public\.kg_ar_admin\(\),false\) then raise exception 'kg:ej_admin'/, f);
  }
  assert.match(sql, /from kg_private\.larprofil l where l\.user_id = p_user\) then\s+return jsonb_build_object\('ok',false,'code','larare'\)/);
  assert.match(sql, /'code','okand_skola'/);
  assert.match(sql, /if p_skola is null then\s+delete from kg_private\.elevskola where user_id = p_user;/);
  assert.match(sql, /revoke all on function public\.kg_admin_satt_elevskola\(uuid,bigint\) from public, anon;/);
  assert.match(sql, /grant execute on function public\.kg_admin_satt_elevskola\(uuid,bigint\) to authenticated;/);
  assert.deepEqual([...sql.matchAll(/FUNCTION public\.(\w+)\(/g)].map(m => m[1]), ['kg_admin_elevskolor', 'kg_admin_satt_elevskola'], 'befintliga funktioner ändras inte');
});

test('Adminvyn: skolväljare per elev, fungerar utan SQL-filen och sparar via RPC', () => {
  assert.match(html, /kgAdminElevskolor=await kgAdminRpc\("kg_admin_elevskolor"\)/);
  assert.match(html, /Skolval per elev: kör sql\/2026-12-07-admin-elevskola\.sql i Supabase\./);
  assert.match(html, /aria-label="Skola"[^`]*onchange="kgAdminSattElevskola\(/);
  assert.match(html, /Lärare – skola i lärarprofilen/);
  assert.match(html, /function kgAdminSattElevskola\(uid,skola\)\{\s+kgAdminKlassAnrop\("kg_admin_satt_elevskola",\{p_user:uid,p_skola:skola\?Number\(skola\):null\}/);
  assert.match(html, /larare:"Lärarkonton har sin skola i lärarprofilen\."/);
});

/* Användarkortet under fliken Användare har samma klass- och skolval (användarbeslut 2026-12-07: ”här vill jag kunna
   flytta elever och byta skola också, alltså när jag är inne på eleven i denna menyn”). Provkört med ersatt
   kgAdminRpc: valen laddas när kortet fälls ut, sparar via kg_admin_satt_klass och kg_admin_satt_elevskola och
   visar sedan det som hämtats om. Lärarkonton får klassval men ingen skolväljare. */
/* ”kan jag se om fler saknar skola/klass?” (2026-12-07): filter i fliken Klasser. Provkört med testdata: Saknar skola
   visar elever utan skola i alla klasser och utan klass, Saknar klass bara Utan klass, lärarkonton räknas inte, och
   sökningen fungerar ovanpå filtret. Utan SQL-filen finns bara Saknar klass. */
test('Klasser: filter för elever som saknar skola, klass eller båda', () => {
  assert.match(html, /id="admin-klass-filter" aria-label="Visa elever"/);
  assert.match(html, /Saknar skola \(\$\{antal\.utanskola\}\)/);
  assert.match(html, /Saknar klass \(\$\{antal\.utanklass\}\)/);
  assert.match(html, /Saknar både skola och klass \(\$\{antal\.utanbada\}\)/);
  assert.match(html, /const saknarSkola=uid=>!!sk && arElev\(uid\) && sk\.elevskola\?\.\[uid\]==null;/);
  assert.match(html, /if\(filtrerar && !elever\.length\) return "";/);
});

test('Användarkortet: klass- och skolval när kortet fälls ut', () => {
  assert.match(html, /<div class="admin-placering" id="admin-plac-\$\{esc\(u\.user_id\)\}"><\/div>/);
  assert.match(html, /if\(this\.open\)\{kgAdminOppnaUsers\.add\('\$\{esc\(u\.user_id\)\}'\);kgAdminVisaPlacering\('\$\{esc\(u\.user_id\)\}'\);\}/);
  assert.match(html, /kgAdminRpc\(klass\?"kg_admin_satt_klass":"kg_admin_satt_elevskola",klass\?\{p_user:uid,p_klass:id\}:\{p_user:uid,p_skola:id\}\)/);
  assert.match(html, /kgAdminKlassData=null; kgAdminElevskolor=null;/);
  assert.equal((html.match(/okand_elev:"Kontot finns inte längre\."/g) || []).length, 1, 'felkoderna står på ett ställe');
});
