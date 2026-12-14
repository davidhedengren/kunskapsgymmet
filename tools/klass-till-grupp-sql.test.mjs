// SQL-test för sql/2026-12-14-klass-till-grupp.sql: elever som väljer en klass hamnar i gruppen som är
// kopplad till klassen. Körs mot en riktig Postgres i WebAssembly (PGlite) med en minimal kopia av
// tabellerna. PGlite ingår inte i repot:
//   npm i --no-save @electric-sql/pglite      (eller sätt PGLITE_MODUL till en sökväg)
//   node --test tools/klass-till-grupp-sql.test.mjs
// Saknas PGlite hoppas testet över.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
let PGlite = null;
try {
  const modul = process.env.PGLITE_MODUL
    ? pathToFileURL(path.join(process.env.PGLITE_MODUL, 'dist/index.js')).href
    : '@electric-sql/pglite';
  ({ PGlite } = await import(modul));
} catch (_) { /* hoppas över */ }
const hoppa = !PGlite && 'PGlite saknas (npm i --no-save @electric-sql/pglite)';

const U = n => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;
const LARARE = U(1), ANNAN_LARARE = U(2);
let db;

// kg_lar_grupp_klass ur 2026-10-06-grupp-klass.sql, så att lärarens koppling prövas med den riktiga funktionen.
function funktion(fil, namn) {
  const s = fs.readFileSync(path.join(dir, '../sql', fil), 'utf8');
  const start = s.search(new RegExp(`CREATE OR REPLACE FUNCTION public\\.${namn}\\(`, 'i'));
  const slut = s.indexOf('$function$;', start) + '$function$;'.length;
  assert.ok(start >= 0 && slut > start, namn);
  return s.slice(start, slut);
}

async function nyDb() {
  const d = new PGlite();
  await d.exec(`
    CREATE SCHEMA auth; CREATE SCHEMA kg_private;
    CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
      $$ SELECT nullif(current_setting('test.uid', true), '')::uuid $$;
    CREATE TABLE public.kg_skola (id bigserial primary key, namn text);
    CREATE TABLE public.kg_klass (id bigserial primary key, namn text unique, ordning int default 100,
      larare boolean not null default false, skapad_av uuid, skapad timestamptz default now());
    CREATE TABLE kg_private.klassmedlem (user_id uuid primary key,
      klass_id bigint not null references public.kg_klass(id) on delete cascade,
      satt timestamptz not null default now(), satt_av uuid);
    CREATE TABLE public.kg_grupp (id bigserial primary key, namn text, kod text, skapad_av uuid,
      skapad timestamptz default now(), synlig boolean not null default false,
      klass_id bigint references public.kg_klass(id) on delete set null);
    CREATE TABLE kg_private.gruppmedlem (grupp_id bigint not null references public.kg_grupp(id) on delete cascade,
      user_id uuid not null, gick_med timestamptz not null default now(), primary key (grupp_id, user_id));
    CREATE TABLE kg_private.grupplarare (grupp_id bigint, user_id uuid, satt timestamptz default now());
    CREATE TABLE kg_private.larprofil (user_id uuid primary key, namn text, skola_id bigint, aktiv boolean default true);
    CREATE TABLE kg_private.elevskola (user_id uuid primary key, skola_id bigint not null);
    CREATE FUNCTION kg_private.ar_larare(p uuid) RETURNS boolean LANGUAGE sql STABLE AS
      $$ SELECT exists(select 1 from kg_private.larprofil l where l.user_id = p and l.aktiv) $$;
    CREATE TABLE auth.users (id uuid primary key, email text);
    INSERT INTO auth.users VALUES ('${LARARE}', 'larare@example.se');
    CREATE FUNCTION public.kg_ar_admin() RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT true $$;
    CREATE FUNCTION kg_private.ny_kod() RETURNS text LANGUAGE sql AS $$ SELECT 'KOD' || floor(random() * 1e6)::text $$;
    CREATE FUNCTION kg_private.anv_namn(p uuid) RETURNS text LANGUAGE sql STABLE AS $$ SELECT 'Lärare' $$;
    CREATE FUNCTION kg_private.lar_har_grupp(p bigint) RETURNS boolean LANGUAGE sql STABLE AS
      $$ SELECT exists(select 1 from kg_private.grupplarare l where l.grupp_id = p and l.user_id = auth.uid()) $$;

    INSERT INTO public.kg_skola(id, namn) VALUES (1, 'Erik Dahlberg'), (2, 'Annan skola');
    INSERT INTO kg_private.larprofil VALUES ('${LARARE}', 'Lärare', 1, true), ('${ANNAN_LARARE}', 'Annan', 2, true);
    INSERT INTO public.kg_klass(id, namn) VALUES (10, 'Te26B'), (11, 'Te26A'), (12, 'Na26');
    -- Dold kursgrupp (kräver länk) och en synlig grupp på en annan skola.
    INSERT INTO public.kg_grupp(id, namn, kod, synlig) VALUES (100, 'Te26B - Ma3c', 'AAA', false),
      (101, 'Te26A - Fy1', 'BBB', false), (102, 'Na26 - Ma1', 'CCC', true);
    INSERT INTO kg_private.grupplarare(grupp_id, user_id) VALUES (100, '${LARARE}'), (101, '${LARARE}'), (102, '${ANNAN_LARARE}');
  `);
  await d.exec(fs.readFileSync(path.join(dir, '../sql/2026-10-06-grupp-klass.sql'), 'utf8')
    .match(/CREATE OR REPLACE FUNCTION kg_private\.grupp_klass_ny_medlem[\s\S]*?for each row execute function kg_private\.grupp_klass_ny_medlem\(\);/)[0]);
  await d.exec(funktion('2026-10-06-grupp-klass.sql', 'kg_lar_grupp_klass'));
  return d;
}
const migrera = async () => d0(fs.readFileSync(path.join(dir, '../sql/2026-12-14-klass-till-grupp.sql'), 'utf8'));
const d0 = sql => db.exec(sql);
const elev = async (n, skola = 1) => { await db.query(`INSERT INTO kg_private.elevskola VALUES ($1, $2)`, [U(n), skola]); return U(n); };
const valjKlass = (uid, klass) => db.query(
  `INSERT INTO kg_private.klassmedlem(user_id, klass_id, satt, satt_av) VALUES ($1, $2, now(), $1)
   ON CONFLICT (user_id) DO UPDATE SET klass_id = excluded.klass_id, satt = now(), satt_av = $1`, [uid, klass]);
const medlem = async (grupp, uid) => (await db.query(
  `SELECT via_klass FROM kg_private.gruppmedlem WHERE grupp_id = $1 AND user_id = $2`, [grupp, uid])).rows[0] ?? null;
const klassAv = async uid => (await db.query(`SELECT klass_id, satt_av FROM kg_private.klassmedlem WHERE user_id = $1`, [uid])).rows[0];
const koppla = async (grupp, klass) => {
  await db.exec(`SET test.uid = '${LARARE}'`);
  const r = (await db.query(`SELECT public.kg_lar_grupp_klass($1, $2) AS r`, [grupp, klass])).rows[0].r;
  await db.exec(`RESET test.uid`);
  return r;
};

beforeEach(async () => { if (!hoppa) db = await nyDb(); });

test('befintliga klassmedlemmar läggs till i den kopplade gruppen när filen körs', { skip: hoppa }, async () => {
  const a = await elev(20), b = await elev(21);
  await valjKlass(a, 10); await valjKlass(b, 10);
  await db.exec(`UPDATE public.kg_grupp SET klass_id = 10 WHERE id = 100`);   // kopplad före migrationen
  assert.equal((await db.query(`SELECT count(*)::int AS n FROM kg_private.gruppmedlem`)).rows[0].n, 0);
  await migrera();
  assert.deepEqual(await medlem(100, a), { via_klass: true });
  assert.deepEqual(await medlem(100, b), { via_klass: true });
  await migrera();   // kan köras om
  assert.equal((await db.query(`SELECT count(*)::int AS n FROM kg_private.gruppmedlem`)).rows[0].n, 2);
});

test('elev som väljer klassen hamnar i gruppen och behåller veckospärren', { skip: hoppa }, async () => {
  await migrera();
  assert.equal((await koppla(100, 10)).ok, true);
  const a = await elev(30);
  await valjKlass(a, 10);
  assert.deepEqual(await medlem(100, a), { via_klass: true });
  assert.equal((await klassAv(a)).satt_av, a, 'raden skrivs inte om, så elevens eget val (och spärren) står kvar');
  assert.equal(await medlem(101, a), null);
});

test('klassbyte: medlemskap via klassen följer med, egna medlemskap ligger kvar', { skip: hoppa }, async () => {
  await migrera();
  await koppla(100, 10); await koppla(101, 11);
  const a = await elev(40), b = await elev(41);
  await valjKlass(a, 10);
  await db.query(`INSERT INTO kg_private.gruppmedlem(grupp_id, user_id) VALUES (100, $1)`, [b]);  // går med via länk
  assert.equal(Number((await klassAv(b)).klass_id), 10, 'gruppen placerar eleven i klassen som förut');
  await valjKlass(a, 11);
  assert.equal(await medlem(100, a), null, 'a kom via klassen och tas bort ur Te26B-gruppen');
  assert.deepEqual(await medlem(101, a), { via_klass: true });
  await valjKlass(b, 12);
  assert.deepEqual(await medlem(100, b), { via_klass: false }, 'b gick med själv och ligger kvar');
  await db.query(`DELETE FROM kg_private.klassmedlem WHERE user_id = $1`, [a]);  // "ingen klass"
  assert.equal(await medlem(101, a), null);
});

test('lärarens koppling lägger in klassens elever, och gruppens elever hamnar i klassen', { skip: hoppa }, async () => {
  await migrera();
  const a = await elev(50), b = await elev(51);
  await valjKlass(a, 10);
  await db.query(`INSERT INTO kg_private.gruppmedlem(grupp_id, user_id) VALUES (100, $1)`, [b]);
  const r = await koppla(100, 10);
  assert.equal(r.ok, true);
  assert.deepEqual(await medlem(100, a), { via_klass: true });
  assert.equal(Number((await klassAv(b)).klass_id), 10);
});

test('behörighet: dold grupp bara för elever på lärarens skola, lärare läggs aldrig till', { skip: hoppa }, async () => {
  await migrera();
  await koppla(100, 10);
  await db.exec(`UPDATE public.kg_grupp SET klass_id = 12 WHERE id = 102`);
  const utomstaende = await elev(60, 2), utanSkola = U(61);
  await valjKlass(utomstaende, 10); await valjKlass(utanSkola, 10);
  assert.equal(await medlem(100, utomstaende), null, 'annan skola: den dolda gruppen kräver länken');
  assert.equal(await medlem(100, utanSkola), null, 'ingen skola vald: den dolda gruppen kräver länken');
  await valjKlass(utomstaende, 12);
  assert.deepEqual(await medlem(102, utomstaende), { via_klass: true }, 'synlig grupp: alla kan redan gå med');
  await valjKlass(LARARE, 10);
  assert.equal(await medlem(100, LARARE), null);
});

test('admin som gör en klass till lärargrupp kopplar gruppen till klassen', { skip: hoppa }, async () => {
  await migrera();
  const a = await elev(70), b = await elev(71);
  await valjKlass(a, 11);
  const r = (await db.query(`SELECT public.kg_admin_grupp_fran_klass(11, 'larare@example.se') AS r`)).rows[0].r;
  assert.equal(r.ok, true);
  assert.equal(r.elever, 1);
  assert.equal(Number((await db.query(`SELECT klass_id FROM public.kg_grupp WHERE id = $1`, [r.id])).rows[0].klass_id), 11);
  assert.deepEqual(await medlem(r.id, a), { via_klass: false }, 'nuvarande elever läggs in som förut');
  await valjKlass(b, 11);
  assert.deepEqual(await medlem(r.id, b), { via_klass: true }, 'elev som väljer klassen senare kommer med');
});

test('elev utan vald skola som finns i lärarens andra grupp kommer med (samma regel som elevlistan)', { skip: hoppa }, async () => {
  await migrera();
  await koppla(100, 10);
  const utanSkola = U(80);
  await db.query(`INSERT INTO kg_private.gruppmedlem(grupp_id, user_id) VALUES (101, $1)`, [utanSkola]);  // lärarens Fy1-grupp
  await valjKlass(utanSkola, 10);
  assert.deepEqual(await medlem(100, utanSkola), { via_klass: true });
  const okand = U(81);
  await valjKlass(okand, 10);
  assert.equal(await medlem(100, okand), null, 'okänd elev utan skola och utan grupp hos läraren kommer inte med');
});
