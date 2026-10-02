CREATE TABLE public.propositions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  investor_id uuid REFERENCES public.investors(id) ON DELETE SET NULL,
  investisseur text NOT NULL,
  artiste text NOT NULL,
  lien text NOT NULL,
  commentaire text
);
GRANT ALL ON public.propositions TO service_role;
ALTER TABLE public.propositions ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.avis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  semaine text NOT NULL,
  investor_id uuid REFERENCES public.investors(id) ON DELETE SET NULL,
  investisseur text NOT NULL,
  artist_id text NOT NULL,
  artiste text,
  texte text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (semaine, investor_id, artist_id)
);
GRANT ALL ON public.avis TO service_role;
ALTER TABLE public.avis ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.selection
  ADD COLUMN spotify text, ADD COLUMN apple_music text, ADD COLUMN instagram text,
  ADD COLUMN youtube text, ADD COLUMN tiktok text,
  ADD COLUMN auditeurs_spotify text, ADD COLUMN abonnes_instagram text, ADD COLUMN dernier_titre text;

CREATE OR REPLACE FUNCTION public.replace_selection(_rows jsonb)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE _sem text := (SELECT r->>'semaine' FROM jsonb_array_elements(_rows) r WHERE coalesce(r->>'semaine','') <> '' LIMIT 1);
BEGIN
  DELETE FROM public.selection WHERE true;
  INSERT INTO public.selection (semaine, rang, type, id, artiste, genre, ville, score, angle, lien_ecoute, embed_url,
    spotify, apple_music, instagram, youtube, tiktok, auditeurs_spotify, abonnes_instagram, dernier_titre)
  SELECT coalesce(r->>'semaine',''), r->>'rang', r->>'type', r->>'id', r->>'artiste', r->>'genre', r->>'ville',
         r->>'score', r->>'angle', r->>'lien_ecoute', r->>'embed_url',
         r->>'spotify', r->>'apple_music', r->>'instagram', r->>'youtube', r->>'tiktok',
         r->>'auditeurs_spotify', r->>'abonnes_instagram', r->>'dernier_titre'
  FROM jsonb_array_elements(_rows) r;
  UPDATE public.selection_meta SET derniere_maj = now(),
    ouverte_le = CASE WHEN semaine IS DISTINCT FROM _sem OR ouverte_le IS NULL THEN now() ELSE ouverte_le END,
    semaine = _sem
  WHERE id = 1;
END $function$;