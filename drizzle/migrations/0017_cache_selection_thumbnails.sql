ALTER TABLE public.selection
  ADD COLUMN thumbnail_url text;

COMMENT ON COLUMN public.selection.thumbnail_url IS 'Server-resolved Spotify oEmbed or YouTube thumbnail cache.';

CREATE OR REPLACE FUNCTION public.replace_selection(_rows jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _sem text := (
    SELECT r->>'semaine'
    FROM jsonb_array_elements(_rows) r
    WHERE coalesce(r->>'semaine', '') <> ''
    LIMIT 1
  );
BEGIN
  DELETE FROM public.selection WHERE true;
  INSERT INTO public.selection (
    semaine, rang, type, id, artiste, genre, ville, score, angle, lien_ecoute, embed_url,
    spotify, apple_music, instagram, youtube, tiktok, auditeurs_spotify, abonnes_instagram,
    dernier_titre, style, statut, faits_marquants, detecte_via, sbr_aide, image, photo, video,
    thumbnail_url
  )
  SELECT
    coalesce(r->>'semaine', ''), r->>'rang', r->>'type', r->>'id', r->>'artiste', r->>'genre',
    r->>'ville', r->>'score', r->>'angle', r->>'lien_ecoute', r->>'embed_url', r->>'spotify',
    r->>'apple_music', r->>'instagram', r->>'youtube', r->>'tiktok', r->>'auditeurs_spotify',
    r->>'abonnes_instagram', r->>'dernier_titre', r->>'style', r->>'statut',
    r->>'faits_marquants', r->>'detecte_via', r->>'sbr_aide', r->>'image', r->>'photo', r->>'video',
    r->>'thumbnail_url'
  FROM jsonb_array_elements(_rows) r;

  UPDATE public.selection_meta
  SET derniere_maj = now(),
      ouverte_le = CASE WHEN semaine IS DISTINCT FROM _sem OR ouverte_le IS NULL THEN now() ELSE ouverte_le END,
      semaine = _sem
  WHERE id = 1;
END
$function$;

REVOKE ALL ON FUNCTION public.replace_selection(jsonb) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.replace_selection(jsonb) TO service_role;