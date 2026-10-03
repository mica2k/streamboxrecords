CREATE TABLE public.swipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  semaine text NOT NULL,
  investor_id uuid NOT NULL REFERENCES public.investors(id) ON DELETE CASCADE,
  investisseur text NOT NULL,
  artist_id text NOT NULL,
  artiste text,
  direction text NOT NULL CHECK (direction IN ('droite','gauche')),
  secondes_ecoutees integer NOT NULL DEFAULT 0,
  commentaire text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (semaine, investor_id, artist_id)
);
GRANT ALL ON public.swipes TO service_role;
ALTER TABLE public.swipes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages swipes" ON public.swipes FOR ALL TO service_role USING (true) WITH CHECK (true);