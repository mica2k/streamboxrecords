ALTER TABLE public.selection_meta ADD COLUMN IF NOT EXISTS semaine text, ADD COLUMN IF NOT EXISTS ouverte_le timestamptz;
CREATE OR REPLACE FUNCTION public.replace_selection(_rows jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _sem text := (SELECT r->>'semaine' FROM jsonb_array_elements(_rows) r WHERE coalesce(r->>'semaine','') <> '' LIMIT 1);
BEGIN
  DELETE FROM public.selection WHERE true;
  INSERT INTO public.selection (semaine, rang, type, id, artiste, genre, ville, score, angle, lien_ecoute, embed_url)
  SELECT coalesce(r->>'semaine',''), r->>'rang', r->>'type', r->>'id', r->>'artiste', r->>'genre', r->>'ville',
         r->>'score', r->>'angle', r->>'lien_ecoute', r->>'embed_url'
  FROM jsonb_array_elements(_rows) r;
  UPDATE public.selection_meta SET derniere_maj = now(),
    ouverte_le = CASE WHEN semaine IS DISTINCT FROM _sem OR ouverte_le IS NULL THEN now() ELSE ouverte_le END,
    semaine = _sem
  WHERE id = 1;
END $$;
REVOKE ALL ON FUNCTION public.replace_selection(jsonb) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.replace_selection(jsonb) TO service_role;