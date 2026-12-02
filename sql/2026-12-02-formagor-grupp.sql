-- Förmågor per elev för hela gruppen (användarbeslut 2026-12-02).
-- Kör hela filen i Supabase SQL Editor. Kan köras om.
-- Kräver lärargrupperna (2026-10-03-larargrupper.sql).
--
-- kg_lar_grupp_svar(p_grupp, p_kurs) ger läraren varje gruppmedlems senaste svar i
-- kursen ([uppgifts-id, rätt, ursprungsId], högst 300 som i historiken). Klienten
-- räknar andel rätt per förmåga med kursens bank. Samma behörighet som
-- kg_lar_grupp_omraden.
begin;
CREATE OR REPLACE FUNCTION public.kg_lar_grupp_svar(p_grupp bigint, p_kurs text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v jsonb;
begin
  if not kg_private.lar_har_grupp(p_grupp) then return jsonb_build_object('ok',false,'code','larare_kravs'); end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',mm.user_id,'namn',kg_private.anv_namn(mm.user_id),'svar',
           (select coalesce(jsonb_agg(jsonb_build_array(x.h->>'id', coalesce((x.h->>'ok')::boolean,false), x.h->>'ursprungsId')
                                      order by x.n), '[]'::jsonb)
              from (select h, n
                      from jsonb_array_elements(case when jsonb_typeof(s.data->'courses'->p_kurs->'history')='array'
                                                     then s.data->'courses'->p_kurs->'history' else '[]'::jsonb end)
                           with ordinality as e(h,n)
                     where jsonb_typeof(h) = 'object' and h ? 'id'
                     order by n desc limit 300) x))
         order by kg_private.anv_namn(mm.user_id)), '[]'::jsonb)
    into v
    from kg_private.gruppmedlem mm
    left join kg_private.state s on s.id = mm.user_id
   where mm.grupp_id = p_grupp;
  return jsonb_build_object('ok',true,'elever',v);
end $function$;

revoke all on function public.kg_lar_grupp_svar(bigint,text) from public, anon;
grant execute on function public.kg_lar_grupp_svar(bigint,text) to authenticated;
NOTIFY pgrst, 'reload schema';
commit;
