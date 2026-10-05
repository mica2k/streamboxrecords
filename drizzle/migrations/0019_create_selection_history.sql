CREATE TABLE public.selection_history (
  semaine text NOT NULL,
  artist_id text NOT NULL,
  rang text,
  type text,
  artiste text,
  genre text,
  ville text,
  thumbnail_url text,
  image text,
  photo text,
  video text,
  archived_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (semaine, artist_id)
);
GRANT ALL ON public.selection_history TO service_role;
ALTER TABLE public.selection_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages selection history"
ON public.selection_history
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);
CREATE INDEX selection_history_week_rank_idx ON public.selection_history (semaine, rang);