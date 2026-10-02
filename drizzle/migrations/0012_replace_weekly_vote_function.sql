CREATE OR REPLACE FUNCTION public.replace_weekly_vote(
  _semaine text,
  _investor_id uuid,
  _investisseur text,
  _artist_id text,
  _artiste text
)
RETURNS TABLE(inserted boolean, previous_artist_id text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _previous text;
BEGIN
  SELECT artist_id INTO _previous
  FROM public.votes
  WHERE semaine = _semaine AND investor_id = _investor_id
  FOR UPDATE;

  IF FOUND THEN
    UPDATE public.votes
    SET artist_id = _artist_id,
        artiste = _artiste,
        investisseur = _investisseur,
        voted_at = now()
    WHERE semaine = _semaine AND investor_id = _investor_id;
    RETURN QUERY SELECT false, _previous;
  ELSE
    INSERT INTO public.votes (semaine, artist_id, artiste, investisseur, investor_id)
    VALUES (_semaine, _artist_id, _artiste, _investisseur, _investor_id);
    RETURN QUERY SELECT true, NULL::text;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.replace_weekly_vote(text, uuid, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.replace_weekly_vote(text, uuid, text, text, text) TO service_role;