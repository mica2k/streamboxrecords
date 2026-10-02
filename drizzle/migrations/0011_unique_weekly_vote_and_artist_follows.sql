CREATE UNIQUE INDEX votes_investor_week_unique_idx
ON public.votes (semaine, investor_id)
WHERE investor_id IS NOT NULL;

CREATE TABLE public.suivis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  semaine text NOT NULL,
  investor_id uuid NOT NULL REFERENCES public.investors(id) ON DELETE CASCADE,
  investisseur text NOT NULL,
  artist_id text NOT NULL,
  artiste text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (semaine, investor_id, artist_id)
);

GRANT ALL ON public.suivis TO service_role;

ALTER TABLE public.suivis ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role can manage follows"
ON public.suivis
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);