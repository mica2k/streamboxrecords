CREATE OR REPLACE FUNCTION public.reset_investor_week(_semaine text, _investor_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  DELETE FROM public.swipes WHERE semaine = _semaine AND investor_id = _investor_id;
  DELETE FROM public.avis WHERE semaine = _semaine AND investor_id = _investor_id;
  DELETE FROM public.votes WHERE semaine = _semaine AND investor_id = _investor_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.reset_investor_week(text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reset_investor_week(text, uuid) TO service_role;