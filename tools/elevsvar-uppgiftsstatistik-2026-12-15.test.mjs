// Fliken Elevsvar i admin (2026-12-15): signalreglerna i usSignaler och att SQL-funktionen
// bara ger summor till admin. Se sql/2026-12-15-uppgiftsstatistik-steg1.sql och Uppgiftslabbet
// agent/UPPGIFTSSTATISTIK_FORSLAG_2026-12-15.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sql = fs.readFileSync(new URL('../sql/2026-12-15-uppgiftsstatistik-steg1.sql', import.meta.url), 'utf8');

function hamta(namn) {
  const start = html.indexOf(`function ${namn}(`);
  assert.ok(start > 0, namn);
  let i = html.indexOf('{', start), djup = 0;
  for (; i < html.length; i++) { if (html[i] === '{') djup++; else if (html[i] === '}' && --djup === 0) break; }
  return html.slice(start, i + 1);
}
const ctx = { levelNumber: q => q.niva };
vm.runInNewContext(hamta('usSignaler') + ';this.usSignaler=usSignaler;', ctx);
const sig = (r, niva) => [...ctx.usSignaler({ miss: [], ledtrad: 0, ...r }, niva ? { niva } : null)];

test('signaler', () => {
  assert.deepEqual(sig({ forsok: 20, elever: 10, ratt: 3 }, 3), ['fel']);
  assert.deepEqual(sig({ forsok: 20, elever: 6, ratt: 3 }, 3), [], 'för få elever för ”nästan alla fel”');
  assert.deepEqual(sig({ forsok: 20, elever: 6, ratt: 8 }, 2), ['svar']);
  assert.deepEqual(sig({ forsok: 20, elever: 6, ratt: 8 }, 3), []);
  assert.deepEqual(sig({ forsok: 10, elever: 6, ratt: 4, miss: [{ miss: 'x', antal: 4 }] }, 3), ['felval']);
  assert.deepEqual(sig({ forsok: 10, elever: 6, ratt: 8, ledtrad: 7 }, 3), ['ledtrad']);
  assert.deepEqual(sig({ forsok: 20, elever: 6, ratt: 20 }, 4), ['latt']);
  assert.deepEqual(sig({ forsok: 20, elever: 6, ratt: 20, ledtrad: 5 }, 4), []);
  assert.deepEqual(sig({ forsok: 0, elever: 0, ratt: 0 }, 1), []);
});

test('SQL: bara admin, inga elever, minst tre elever per uppgift', () => {
  assert.match(sql, /kg_ar_admin\(\)/);
  assert.match(sql, /not kg_private\.ar_larare\(s\.id\)/);
  assert.match(sql, /greatest\(coalesce\(p_min_elever,5\),3\)/);
  assert.match(sql, /revoke all on function public\.kg_admin_uppgiftsstat\(text,date,integer\) from public, anon;/);
  const utdata = sql.slice(sql.indexOf('select jsonb_agg(jsonb_build_object(\n'));
  assert.ok(!/uid|user_id|epost|namn/.test(utdata), 'svaret innehåller inga elevuppgifter');
});
