-- =====================================================================
-- Kunskapsgymmet: elever som väljer en klass hamnar i gruppen som är kopplad till klassen
-- (användarbeslut 2026-12-14, kursgruppen för Te26B).
--
-- Kräver 2026-10-03-larargrupper.sql, 2026-10-04-skolor-och-larare.sql, 2026-10-05-elevskola.sql och
-- 2026-10-06-grupp-klass.sql. Kör hela filen i Supabase → SQL Editor. Den kan köras om utan skada.
--
-- Tidigare gällde kopplingen bara åt ena hållet: den som gick med i gruppen lades i klassen. Nu gäller
-- den åt båda hållen.
--   * En elev som väljer klassen (eller placeras i den) läggs till i alla grupper som är kopplade till
--     klassen.
--   * När en lärare kopplar en grupp till en klass läggs klassens nuvarande elever till i gruppen.
--   * Den här filen lägger också till de elever som redan står i en kopplad klass men saknas i gruppen.
--   * Adminfunktionen kg_admin_grupp_fran_klass kopplar nu också den nya gruppen till klassen.
--   * Byter en elev klass tas hen bort ur de grupper som hen bara kom med i via den gamla klassen
--     (gruppmedlem.via_klass). Den som gick med själv eller lades till av läraren ligger kvar.
--
-- Behörighet: en elev läggs bara till automatiskt om gruppen är synlig (alla kan redan gå med i den via
-- "Hitta min lärare"), om eleven går på samma skola som någon av gruppens lärare, eller om eleven redan
-- finns i någon annan grupp hos gruppens lärare. Det är samma regel som för elevlistan när läraren själv
-- lägger till elever (kg_private.lar_valbar_elev), så det som där står som "att lägga till" i den kopplade
-- klassen kommer med. Den som väljer ett klassnamn från en annan skola hamnar inte i en dold grupp.
-- Ändrat 2026-12-14 (samma dag): kravet på samma skola räckte inte. Elever utan vald skola som fanns i
-- lärarens andra grupper kom inte med.
-- =====================================================================

begin;

alter table kg_private.gruppmedlem add column if not exists via_klass boolean not null default false;

-- Får eleven läggas till i gruppen automatiskt?
create or replace function kg_private.klass_grupp_tillaten(p_grupp bigint, p_user uuid)
returns boolean language sql stable security definer set search_path to '' as $$
  select not kg_private.ar_larare(p_user)
    and not exists (select 1 from kg_private.larprofil l where l.user_id = p_user and l.aktiv)
    and exists (select 1 from public.kg_grupp g where g.id = p_grupp and g.klass_id is not null)
    and (
      exists (select 1 from public.kg_grupp g where g.id = p_grupp and g.synlig)
      or exists (select 1 from kg_private.elevskola e
                   join kg_private.larprofil l on l.skola_id = e.skola_id and l.aktiv
                   join kg_private.grupplarare gl on gl.user_id = l.user_id
                  where e.user_id = p_user and gl.grupp_id = p_grupp)
      or exists (select 1 from kg_private.grupplarare gl
                   join kg_private.grupplarare gl2 on gl2.user_id = gl.user_id
                   join kg_private.gruppmedlem m on m.grupp_id = gl2.grupp_id
                  where gl.grupp_id = p_grupp and m.user_id = p_user)
    )
$$;
revoke all on function kg_private.klass_grupp_tillaten(bigint, uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- Elevens klass ändras: lägg till i den nya klassens grupper, ta bort ur den gamla klassens grupper
-- (bara medlemskap som kom via klassen).
create or replace function kg_private.klass_grupp_synk()
returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if tg_op in ('UPDATE', 'DELETE') then
    delete from kg_private.gruppmedlem m
     using public.kg_grupp g
     where m.grupp_id = g.id and g.klass_id = old.klass_id
       and m.user_id = old.user_id and m.via_klass;
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    insert into kg_private.gruppmedlem(grupp_id, user_id, via_klass)
    select g.id, new.user_id, true
      from public.kg_grupp g
     where g.klass_id = new.klass_id
       and kg_private.klass_grupp_tillaten(g.id, new.user_id)
    on conflict (grupp_id, user_id) do nothing;
    return new;
  end if;
  return old;
end $$;
revoke all on function kg_private.klass_grupp_synk() from public, anon, authenticated;

drop trigger if exists klass_grupp_ny on kg_private.klassmedlem;
create trigger klass_grupp_ny after insert on kg_private.klassmedlem
  for each row execute function kg_private.klass_grupp_synk();
drop trigger if exists klass_grupp_byte on kg_private.klassmedlem;
create trigger klass_grupp_byte after update of klass_id on kg_private.klassmedlem
  for each row when (old.klass_id is distinct from new.klass_id)
  execute function kg_private.klass_grupp_synk();
drop trigger if exists klass_grupp_bort on kg_private.klassmedlem;
create trigger klass_grupp_bort after delete on kg_private.klassmedlem
  for each row execute function kg_private.klass_grupp_synk();

-- ---------------------------------------------------------------------
-- En grupp kopplas till en klass: klassens elever läggs till i gruppen.
create or replace function kg_private.grupp_klass_kopplad()
returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if new.klass_id is not null then
    insert into kg_private.gruppmedlem(grupp_id, user_id, via_klass)
    select new.id, km.user_id, true
      from kg_private.klassmedlem km
     where km.klass_id = new.klass_id
       and kg_private.klass_grupp_tillaten(new.id, km.user_id)
    on conflict (grupp_id, user_id) do nothing;
  end if;
  return new;
end $$;
revoke all on function kg_private.grupp_klass_kopplad() from public, anon, authenticated;

drop trigger if exists grupp_klass_kopplad on public.kg_grupp;
create trigger grupp_klass_kopplad after update of klass_id on public.kg_grupp
  for each row when (new.klass_id is distinct from old.klass_id)
  execute function kg_private.grupp_klass_kopplad();
drop trigger if exists grupp_klass_kopplad_ny on public.kg_grupp;
create trigger grupp_klass_kopplad_ny after insert on public.kg_grupp
  for each row when (new.klass_id is not null)
  execute function kg_private.grupp_klass_kopplad();

-- ---------------------------------------------------------------------
-- Gruppens nya medlem läggs i gruppens klass (2026-10-06). Ändrat: raden skrivs bara om när klassen
-- faktiskt byts. Annars skulle en elev som själv valt klassen och därefter lagts till via klassen få
-- satt_av = null och förlora veckospärren för klassbyte.
CREATE OR REPLACE FUNCTION kg_private.grupp_klass_ny_medlem()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_klass bigint;
begin
  select g.klass_id into v_klass from public.kg_grupp g where g.id = new.grupp_id;
  if v_klass is not null and not kg_private.ar_larare(new.user_id) then
    insert into kg_private.klassmedlem(user_id, klass_id, satt, satt_av)
    values (new.user_id, v_klass, now(), null)
    on conflict (user_id) do update set klass_id = excluded.klass_id, satt = now(), satt_av = null
     where kg_private.klassmedlem.klass_id is distinct from excluded.klass_id;
  end if;
  return new;
end $function$;
revoke all on function kg_private.grupp_klass_ny_medlem() from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- Admin: gör en befintlig topplisteklass till en lärargrupp (2026-10-03). Ändrat: gruppen kopplas nu
-- också till klassen, så att elever som väljer klassen senare kommer med.
CREATE OR REPLACE FUNCTION public.kg_admin_grupp_fran_klass(p_klass bigint, p_epost text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare k public.kg_klass%rowtype; v_uid uuid; v_id bigint; v_kod text; v_n int;
begin
  if not coalesce(public.kg_ar_admin(),false) then return jsonb_build_object('ok',false,'code','admin_kravs'); end if;
  select * into k from public.kg_klass where id = p_klass;
  if not found or k.larare then return jsonb_build_object('ok',false,'code','okand_klass'); end if;
  select id into v_uid from auth.users where lower(btrim(email)) = lower(btrim(coalesce(p_epost,''))) limit 1;
  if v_uid is null then return jsonb_build_object('ok',false,'code','okant_konto'); end if;
  if not kg_private.ar_larare(v_uid) then return jsonb_build_object('ok',false,'code','ej_larare'); end if;
  v_kod := kg_private.ny_kod();
  insert into public.kg_grupp(namn,kod,skapad_av) values (left(k.namn,40), v_kod, v_uid) returning id into v_id;
  insert into kg_private.grupplarare(grupp_id,user_id) values (v_id, v_uid);
  insert into kg_private.gruppmedlem(grupp_id,user_id)
  select v_id, m.user_id from kg_private.klassmedlem m
   where m.klass_id = p_klass and not kg_private.ar_larare(m.user_id)
  on conflict do nothing;
  get diagnostics v_n = row_count;
  update public.kg_grupp set klass_id = p_klass where id = v_id;
  return jsonb_build_object('ok',true,'id',v_id,'kod',v_kod,'elever',v_n,'larare',kg_private.anv_namn(v_uid));
end $function$;

-- ---------------------------------------------------------------------
-- Elever som redan står i en kopplad klass men saknas i gruppen.
insert into kg_private.gruppmedlem(grupp_id, user_id, via_klass)
select g.id, km.user_id, true
  from public.kg_grupp g
  join kg_private.klassmedlem km on km.klass_id = g.klass_id
 where g.klass_id is not null
   and kg_private.klass_grupp_tillaten(g.id, km.user_id)
on conflict (grupp_id, user_id) do nothing;

commit;

-- Kontroll efteråt: antal elever per kopplad grupp, och hur många av dem som kom via klassen.
-- select g.namn, k.namn as klass, count(m.*) as elever, count(m.*) filter (where m.via_klass) as via_klass
--   from public.kg_grupp g join public.kg_klass k on k.id = g.klass_id
--   left join kg_private.gruppmedlem m on m.grupp_id = g.id
--  group by g.namn, k.namn order by g.namn;
