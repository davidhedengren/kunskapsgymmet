-- =====================================================================
-- Kunskapsgymmet: eleven får veta om ett träningspass är tilldelat individuellt
-- (användarbeslut 2026-12-16).
--
-- Kräver 2026-10-04-skolor-och-larare.sql och 2026-10-16-traningspass-elevval.sql (kolumnen
-- kg_provtraning.elever). Kör hela filen i Supabase → SQL Editor. Den kan köras om utan skada.
--
-- Ett pass till en grupp ger varje elev bara nivåer som hen har nått i sin egen träning
-- (provInomElevensNivaer i index.html), så att en svag elev inte får nivå 4–5. En elev som läraren
-- har valt individuellt ska få alla nivåer läraren valt, även sådana som eleven inte har låst upp.
-- kg_private.prov_json får därför fältet 'individuell': sant när eleven står i passets elever.
-- Står eleven både i en vald grupp och bland de individuellt valda gäller det individuella valet.
--
-- Innan filen är körd saknas fältet, och då gäller spärren för alla elever (även individuella).
-- Oförändrat i övrigt: samma fält som i 2026-10-04-skolor-och-larare.sql.
-- =====================================================================

begin;

CREATE OR REPLACE FUNCTION kg_private.prov_json(p public.kg_provtraning, p_uid uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object(
    'id',p.id,'kod',p.kod,'titel',p.titel,'kurs',p.kurs,'spar',p.spar,
    'omraden',to_jsonb(p.omraden),'nivaer',to_jsonb(p.nivaer),'antal',p.antal,'alla',p.alla,
    'datum',p.datum,'aktiv',p.aktiv,
    'klass',(select k.namn from public.kg_klass k where k.id = p.klass_id),
    'larare',kg_private.anv_namn(p.larare),
    'individuell',coalesce(p_uid = any(p.elever), false),
    'klara',coalesce((select r.klara from kg_private.provresultat r where r.prov_id=p.id and r.user_id=p_uid),0),
    'ratt',coalesce((select r.ratt from kg_private.provresultat r where r.prov_id=p.id and r.user_id=p_uid),0))
$function$;

commit;
