-- =====================================================================
-- Kunskapsgymmet: admin kan sätta en elevs skola (2026-12-07)
-- Kräver 2026-10-05-elevskola.sql. Kör hela filen i Supabase → SQL Editor.
-- Den kan köras om utan skada och ändrar inga befintliga funktioner.
--
-- Bakgrund: en lärares elevlista (kg_lar_elevlista) visar elever som valt
-- lärarens skola. En elev som bara valt klass på topplistan syns inte, och
-- tidigare kunde bara eleven själv välja skola (Min skola).
--
--   * kg_admin_elevskolor()                  alla elevers skola, skolorna och
--                                            vilka konton som är lärare
--   * kg_admin_satt_elevskola(p_user,p_skola) sätter elevens skola, null tar bort
--
-- Bara admin. Lärarkonton får ingen elevskola: deras skola står i lärarprofilen.
-- =====================================================================

begin;

CREATE OR REPLACE FUNCTION public.kg_admin_elevskolor()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if auth.uid() is null then raise exception 'kg:ej_inloggad'; end if;
  if not coalesce(public.kg_ar_admin(),false) then raise exception 'kg:ej_admin'; end if;
  return jsonb_build_object('ok',true,
    'skolor', coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'namn',s.namn) order by lower(s.namn))
                          from public.kg_skola s), '[]'::jsonb),
    'elevskola', coalesce((select jsonb_object_agg(e.user_id::text, e.skola_id) from kg_private.elevskola e), '{}'::jsonb),
    'larare', coalesce((select jsonb_agg(l.user_id) from kg_private.larprofil l), '[]'::jsonb));
end $function$;

CREATE OR REPLACE FUNCTION public.kg_admin_satt_elevskola(p_user uuid, p_skola bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if auth.uid() is null then raise exception 'kg:ej_inloggad'; end if;
  if not coalesce(public.kg_ar_admin(),false) then raise exception 'kg:ej_admin'; end if;
  if p_user is null or not exists (select 1 from auth.users u where u.id = p_user) then
    return jsonb_build_object('ok',false,'code','okand_elev');
  end if;
  if exists (select 1 from kg_private.larprofil l where l.user_id = p_user) then
    return jsonb_build_object('ok',false,'code','larare');
  end if;
  if p_skola is null then
    delete from kg_private.elevskola where user_id = p_user;
    return jsonb_build_object('ok',true);
  end if;
  if not exists (select 1 from public.kg_skola where id = p_skola) then
    return jsonb_build_object('ok',false,'code','okand_skola');
  end if;
  insert into kg_private.elevskola(user_id,skola_id) values (p_user, p_skola)
  on conflict (user_id) do update set skola_id = excluded.skola_id, satt = now();
  return jsonb_build_object('ok',true);
end $function$;

revoke all on function public.kg_admin_elevskolor() from public, anon;
revoke all on function public.kg_admin_satt_elevskola(uuid,bigint) from public, anon;
grant execute on function public.kg_admin_elevskolor() to authenticated;
grant execute on function public.kg_admin_satt_elevskola(uuid,bigint) to authenticated;

commit;
