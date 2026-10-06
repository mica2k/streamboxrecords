CREATE OR REPLACE FUNCTION public.rename_investor(_investor_id uuid, _nom text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  normalized text := trim(regexp_replace(_nom, '\s+', ' ', 'g'));
BEGIN
  IF normalized IS NULL OR char_length(normalized) < 2 OR char_length(normalized) > 80 THEN
    RAISE EXCEPTION 'invalid_name';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('rename_investor'));
  IF NOT EXISTS (SELECT 1 FROM public.investors WHERE id = _investor_id AND active = true) THEN
    RAISE EXCEPTION 'not_found';
  END IF;
  IF EXISTS (SELECT 1 FROM public.investors WHERE id <> _investor_id AND active = true AND lower(nom) = lower(normalized)) THEN
    RAISE EXCEPTION 'duplicate';
  END IF;
  UPDATE public.investors SET nom = normalized WHERE id = _investor_id;
  UPDATE public.votes SET investisseur = normalized WHERE investor_id = _investor_id;
  UPDATE public.avis SET investisseur = normalized WHERE investor_id = _investor_id;
  UPDATE public.swipes SET investisseur = normalized WHERE investor_id = _investor_id;
  UPDATE public.suivis SET investisseur = normalized WHERE investor_id = _investor_id;
  UPDATE public.propositions SET investisseur = normalized WHERE investor_id = _investor_id;
  RETURN normalized;
END;
$$;
REVOKE ALL ON FUNCTION public.rename_investor(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rename_investor(uuid, text) TO service_role;