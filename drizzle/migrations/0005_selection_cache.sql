CREATE TABLE public.selection (
  row_id bigserial PRIMARY KEY,
  semaine text NOT NULL DEFAULT '',
  rang text, type text, id text, artiste text, genre text, ville text,
  score text, angle text, lien_ecoute text, embed_url text
);
GRANT ALL ON public.selection TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.selection_row_id_seq TO service_role;
ALTER TABLE public.selection ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.selection_meta (
  id integer PRIMARY KEY DEFAULT 1,
  derniere_maj timestamptz
);
GRANT ALL ON public.selection_meta TO service_role;
ALTER TABLE public.selection_meta ENABLE ROW LEVEL SECURITY;
INSERT INTO public.selection_meta (id, derniere_maj) VALUES (1, NULL);

CREATE OR REPLACE FUNCTION public.replace_selection(_rows jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM public.selection WHERE true;
  INSERT INTO public.selection (semaine, rang, type, id, artiste, genre, ville, score, angle, lien_ecoute, embed_url)
  SELECT coalesce(r->>'semaine',''), r->>'rang', r->>'type', r->>'id', r->>'artiste', r->>'genre', r->>'ville',
         r->>'score', r->>'angle', r->>'lien_ecoute', r->>'embed_url'
  FROM jsonb_array_elements(_rows) r;
  UPDATE public.selection_meta SET derniere_maj = now() WHERE id = 1;
END $$;
REVOKE ALL ON FUNCTION public.replace_selection(jsonb) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.replace_selection(jsonb) TO service_role;