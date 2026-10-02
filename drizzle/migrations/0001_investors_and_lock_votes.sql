CREATE TABLE public.investors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nom text NOT NULL CHECK (char_length(nom) BETWEEN 2 AND 120),
  email text CHECK (email IS NULL OR char_length(email) <= 255),
  cle text NOT NULL UNIQUE CHECK (char_length(cle) BETWEEN 16 AND 128),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.investors TO service_role;
ALTER TABLE public.investors ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can vote" ON public.votes;
REVOKE ALL ON public.votes FROM anon, authenticated;
ALTER TABLE public.votes ADD COLUMN investor_id uuid REFERENCES public.investors(id) ON DELETE SET NULL;