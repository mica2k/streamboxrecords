CREATE TABLE public.votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  semaine text NOT NULL CHECK (char_length(semaine) BETWEEN 1 AND 20),
  artist_id text NOT NULL CHECK (char_length(artist_id) BETWEEN 1 AND 100),
  artiste text CHECK (artiste IS NULL OR char_length(artiste) <= 200),
  investisseur text NOT NULL CHECK (char_length(investisseur) BETWEEN 2 AND 120),
  voted_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX votes_unique_idx ON public.votes (semaine, artist_id, lower(investisseur));
GRANT INSERT ON public.votes TO anon, authenticated;
GRANT ALL ON public.votes TO service_role;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can vote" ON public.votes FOR INSERT TO anon, authenticated WITH CHECK (true);