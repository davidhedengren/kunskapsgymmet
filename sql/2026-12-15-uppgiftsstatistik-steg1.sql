-- =====================================================================
-- Kunskapsgymmet: statistik per uppgift, steg 1 (admin)
-- 2026-12-15. Används av adminfliken Elevsvar i index.html (usHamta). Se Uppgiftslabbet agent/UPPGIFTSSTATISTIK_FORSLAG_2026-12-15.md.
--
-- Läser bara det som redan finns i elevernas molnsparning: de senaste 300 försöken per kurs
-- (uppgifts-id, deluppgift, rätt/fel, ledtråd, valda felaktiga alternativ). Ingen ny data sparas
-- och ingen elev pekas ut: svaret innehåller bara summor per uppgift, och en uppgift visas först när
-- minst p_min_elever olika elever har svarat. Lärarkonton (och admin) räknas inte.
--
-- Bara admin får anropa funktionen. Kör hela filen i Supabase → SQL Editor. Den kan köras om utan skada.
-- =====================================================================

begin;

CREATE OR REPLACE FUNCTION public.kg_admin_uppgiftsstat(p_kurs text, p_sedan date DEFAULT NULL, p_min_elever integer DEFAULT 5)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if auth.uid() is null or not coalesce(public.kg_ar_admin(),false) then
    return jsonb_build_object('ok',false,'code','admin_kravs');
  end if;
  if p_kurs is null or p_kurs !~ '^[a-z0-9]{1,12}$' then
    return jsonb_build_object('ok',false,'code','kurs_saknas');
  end if;
  return jsonb_build_object('ok',true,'kurs',p_kurs,'sedan',p_sedan,'lista',coalesce((
    with elev as (
      select s.id, s.data->'courses'->p_kurs->'history' as hist
        from kg_private.state s
       where jsonb_typeof(s.data->'courses'->p_kurs->'history') = 'array'
         and not kg_private.ar_larare(s.id)
    ), f as (
      select e.id as uid,
             coalesce(nullif(h->>'ursprungsId',''), h->>'id') as uppgift,
             nullif(h->>'deluppgift','') as del,
             coalesce((h->>'ok')::boolean,false) as ok,
             coalesce((h->>'hint')::boolean,false) as ledtrad,
             case when jsonb_typeof(h->'miss') = 'array' then h->'miss' else '[]'::jsonb end as miss
        from elev e, jsonb_array_elements(e.hist) h
       where (h->>'at') ~ '^[0-9]+(\.[0-9]+)?$'
         and coalesce(h->>'id','') <> ''
         and (p_sedan is null or to_timestamp(((h->>'at')::numeric)/1000.0) >= p_sedan)
    ), g as (
      select uppgift, del,
             count(*) as forsok,
             count(distinct uid) as elever,
             count(*) filter (where ok) as ratt,
             count(*) filter (where ledtrad) as ledtrad
        from f
       group by uppgift, del
      having count(distinct uid) >= greatest(coalesce(p_min_elever,5),3)
    ), m as (
      select q.uppgift, q.del,
             jsonb_agg(jsonb_build_object('miss',q.miss,'antal',q.antal) order by q.antal desc) as miss
        from (select f.uppgift, f.del, x.miss, count(*) as antal
                from f, jsonb_array_elements_text(f.miss) as x(miss)
               group by f.uppgift, f.del, x.miss) q
       group by q.uppgift, q.del
    )
    select jsonb_agg(jsonb_build_object(
             'uppgift',g.uppgift,'del',g.del,'forsok',g.forsok,'elever',g.elever,
             'ratt',g.ratt,'ledtrad',g.ledtrad,'miss',coalesce(m.miss,'[]'::jsonb))
           order by g.ratt::numeric/g.forsok, g.forsok desc)
      from g left join m on m.uppgift = g.uppgift and m.del is not distinct from g.del
  ),'[]'::jsonb));
end $function$;

revoke all on function public.kg_admin_uppgiftsstat(text,date,integer) from public, anon;
grant execute on function public.kg_admin_uppgiftsstat(text,date,integer) to authenticated;

commit;
