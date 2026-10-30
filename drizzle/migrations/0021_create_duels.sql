CREATE TABLE public.duels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  semaine text NOT NULL,
  investor_id uuid NOT NULL,
  investisseur text,
  pair_key text NOT NULL,
  gagnant_id text,
  perdant_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (semaine, investor_id, pair_key)
);
GRANT ALL ON public.duels TO service_role;
ALTER TABLE public.duels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.swipes ADD COLUMN IF NOT EXISTS ecoute_s integer;