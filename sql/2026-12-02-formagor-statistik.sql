-- Förmågor i matematik i lärarens statistik (användarbeslut 2026-12-02).
-- Kör hela filen i Supabase SQL Editor. Kan köras om.
-- Kräver befintliga pass- och lärarmigrationer (2026-10-02–2026-10-16).
--
-- 1. provresultat får kolumnen per_formaga: elevens svar i passet per förmåga
--    ({"procedur":{"f":12,"r":9}, ...}). Klienten räknar dem med uppgifternas
--    förmågetaggar och skickar dem med kg_prov_rapportera_formagor. Den gamla
--    kg_prov_rapportera behåller sin signatur, så äldre klienter fungerar.
-- 2. kg_prov_sammanstallning returnerar också 'formagor' för hela passet och
--    'formagor' per elev i elevlistan. Allt annat är oförändrat från
--    2026-10-16-traningspass-elevval.sql.
-- 3. kg_lar_elev_svar ger läraren elevens senaste svar (uppgifts-id och rätt/fel,
--    högst 300 per kurs som i historiken) så att förmågorna kan räknas med
--    kursens bank. Samma behörighet som kg_lar_elev.
begin;
alter table kg_private.provresultat add column if not exists per_formaga jsonb not null default '{}'::jsonb;

CREATE OR REPLACE FUNCTION public.kg_prov_rapportera_formagor(p_prov bigint, p_formaga jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid := auth.uid(); v jsonb := '{}'::jsonb; o record; f int; r int;
begin
  if uid is null then return jsonb_build_object('ok',false,'code','ej_inloggad'); end if;
  -- Bara de fem förmågorna och rimliga heltal sparas.
  if jsonb_typeof(p_formaga) = 'object' then
    for o in select key, value from jsonb_each(p_formaga) loop
      if o.key in ('begrepp','procedur','problemlösning','modellering','resonemang')
         and jsonb_typeof(o.value) = 'object'
         and coalesce(o.value->>'f','0') ~ '^[0-9]{1,6}$' and coalesce(o.value->>'r','0') ~ '^[0-9]{1,6}$' then
        f := least(coalesce((o.value->>'f')::int,0),5000);
        r := least(coalesce((o.value->>'r')::int,0),f);
        v := v || jsonb_build_object(o.key, jsonb_build_object('f',f,'r',r));
      end if;
    end loop;
  end if;
  -- Raden skapas av kg_prov_rapportera, som också kontrollerar att eleven deltar i passet.
  update kg_private.provresultat set per_formaga = v, uppdaterad = now()
   where prov_id = p_prov and user_id = uid;
  return jsonb_build_object('ok', found);
end $function$;

CREATE OR REPLACE FUNCTION public.kg_prov_sammanstallning(p_prov bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid := auth.uid(); p public.kg_provtraning%rowtype; v_elever int; v_tranat int; v_omr jsonb; v_klara int; v_lista jsonb; v_form jsonb;
begin
  if uid is null then return jsonb_build_object('ok',false,'code','ej_inloggad'); end if;
  select * into p from public.kg_provtraning where id = p_prov;
  if not found then return jsonb_build_object('ok',false,'code','okand'); end if;
  if not kg_private.prov_lar_kan(p) then return jsonb_build_object('ok',false,'code','larare_kravs'); end if;
  with elever as (
    select unnest(p.elever) user_id
    union
    select m.user_id from kg_private.klassmedlem m
      join public.kg_klass k on k.id = m.klass_id
     where p.klass_id is not null and m.klass_id = p.klass_id and not k.larare
    union select d.user_id from kg_private.provdeltagare d where d.prov_id = p.id
    union select r.user_id from kg_private.provresultat r where r.prov_id = p.id
    union select g.user_id from kg_private.gruppmedlem g where g.grupp_id = any(p.grupper)
  )
  select count(*), coalesce(jsonb_agg(jsonb_build_object(
           'id',e.user_id,'namn',kg_private.anv_namn(e.user_id),
           'klara',coalesce(r.klara,0),'ratt',coalesce(r.ratt,0),
           'formagor',coalesce(r.per_formaga,'{}'::jsonb),
           'dold',exists (select 1 from kg_private.provdold d where d.prov_id = p.id and d.user_id = e.user_id))
         order by kg_private.anv_namn(e.user_id)), '[]'::jsonb)
    into v_elever, v_lista
    from elever e left join kg_private.provresultat r on r.prov_id = p.id and r.user_id = e.user_id;
  select count(*), coalesce(sum(klara),0) into v_tranat, v_klara
    from kg_private.provresultat where prov_id = p.id and klara > 0;
  select coalesce(jsonb_object_agg(o, jsonb_build_object('forsok',f,'ratt',r,'elever',e)), '{}'::jsonb) into v_omr
    from (
      select o.key as o,
             sum(coalesce((o.value->>'f')::int,0)) as f,
             sum(coalesce((o.value->>'r')::int,0)) as r,
             count(*) filter (where coalesce((o.value->>'f')::int,0) > 0) as e
        from kg_private.provresultat res, jsonb_each(res.per_omr) o
       where res.prov_id = p.id
       group by o.key
    ) x;
  select coalesce(jsonb_object_agg(k, jsonb_build_object('f',f,'r',r,'elever',e)), '{}'::jsonb) into v_form
    from (
      select o.key as k,
             sum(coalesce((o.value->>'f')::int,0)) as f,
             sum(coalesce((o.value->>'r')::int,0)) as r,
             count(*) filter (where coalesce((o.value->>'f')::int,0) > 0) as e
        from kg_private.provresultat res, jsonb_each(res.per_formaga) o
       where res.prov_id = p.id and jsonb_typeof(o.value) = 'object'
       group by o.key
    ) y;
  return jsonb_build_object('ok',true,'elever',v_elever,'tranat',v_tranat,'uppgifter',v_klara,
                            'omraden',v_omr,'formagor',v_form,'elevlista',v_lista,'prov',kg_private.prov_json(p, uid));
end $function$;

CREATE OR REPLACE FUNCTION public.kg_lar_elev_svar(p_grupp bigint, p_user uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v jsonb;
begin
  if not kg_private.lar_har_grupp(p_grupp) then return jsonb_build_object('ok',false,'code','larare_kravs'); end if;
  if not exists (select 1 from kg_private.gruppmedlem where grupp_id = p_grupp and user_id = p_user) then
    return jsonb_build_object('ok',false,'code','ej_medlem');
  end if;
  -- Per kurs: [id, rätt, ursprungsId] för de senaste svaren (historiken har högst 300).
  select coalesce(jsonb_object_agg(kurs, svar), '{}'::jsonb) into v
    from (
      select c.key as kurs,
             (select coalesce(jsonb_agg(jsonb_build_array(x.h->>'id', coalesce((x.h->>'ok')::boolean,false), x.h->>'ursprungsId')
                                        order by x.n), '[]'::jsonb)
                from (select h, n
                        from jsonb_array_elements(case when jsonb_typeof(c.value->'history')='array' then c.value->'history' else '[]'::jsonb end)
                             with ordinality as e(h,n)
                       where jsonb_typeof(h) = 'object' and h ? 'id'
                       order by n desc limit 300) x) as svar
        from kg_private.state s,
             jsonb_each(case when jsonb_typeof(s.data->'courses')='object' then s.data->'courses' else '{}'::jsonb end) c
       where s.id = p_user and c.key <> 'none'
    ) y;
  return jsonb_build_object('ok',true,'kurser',v);
end $function$;

revoke all on function public.kg_prov_rapportera_formagor(bigint,jsonb) from public, anon;
grant execute on function public.kg_prov_rapportera_formagor(bigint,jsonb) to authenticated;
revoke all on function public.kg_prov_sammanstallning(bigint) from public, anon;
grant execute on function public.kg_prov_sammanstallning(bigint) to authenticated;
revoke all on function public.kg_lar_elev_svar(bigint,uuid) from public, anon;
grant execute on function public.kg_lar_elev_svar(bigint,uuid) to authenticated;
NOTIFY pgrst, 'reload schema';
commit;
