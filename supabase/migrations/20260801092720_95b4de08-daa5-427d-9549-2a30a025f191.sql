CREATE TABLE public.demo_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  artist_name TEXT NOT NULL,
  real_name TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  city TEXT,
  country TEXT,
  project_title TEXT NOT NULL,
  genre TEXT,
  release_status TEXT,
  release_date TEXT,
  music_link TEXT NOT NULL,
  extra_link TEXT,
  instagram TEXT,
  tiktok TEXT,
  audience TEXT,
  message TEXT,
  audio_path TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT INSERT ON public.demo_submissions TO anon, authenticated;
GRANT ALL ON public.demo_submissions TO service_role;

ALTER TABLE public.demo_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a demo"
ON public.demo_submissions
FOR INSERT
TO anon, authenticated
WITH CHECK (true);